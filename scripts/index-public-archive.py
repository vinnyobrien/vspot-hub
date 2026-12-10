"""Refresh the public V-Spot catalogue from first-party feeds or approved post exports."""
import argparse
import csv
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
import io
import json
from pathlib import Path, PurePosixPath
import re
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
PUBLISHER = "https://www.vinnyandco.com"
FEEDS = {
    "Substack": PUBLISHER + "/feed",
    "Nearly News": "https://anchor.fm/s/e9980bb8/podcast/rss",
    "The Ostrich Report": "https://anchor.fm/s/1059aeb78/podcast/rss",
    "The Struggle Bus": "https://anchor.fm/s/10583aea4/podcast/rss",
}
CONTENT = "{http://purl.org/rss/1.0/modules/content/}encoded"
AUTHOR = "{http://purl.org/dc/elements/1.1/}creator"
BLOCKS = {"p", "article", "div", "section", "li", "h1", "h2", "h3", "h4", "br", "blockquote", "tr"}
IGNORED = {"script", "style", "noscript", "iframe", "svg", "template"}
LOCKED = re.compile(r'class=["\'][^"\']*(?:paywall|paid-content|subscription-widget-wrap)[^"\']*["\']', re.I)


class TextParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.hidden = []

    def handle_starttag(self, tag, attrs):
        if tag in IGNORED:
            self.hidden.append(tag)
        elif not self.hidden and tag in BLOCKS:
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if self.hidden and self.hidden[-1] == tag:
            self.hidden.pop()
        elif not self.hidden and tag in BLOCKS:
            self.parts.append("\n")

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)


def plain(html):
    parser = TextParser()
    parser.feed(html)
    parser.close()
    return "\n\n".join(filter(None, (" ".join(line.split()) for line in "".join(parser.parts).splitlines())))


def read_url(url):
    request = Request(url, headers={"User-Agent": "V-Spot public archive index/1.0"})
    with urlopen(request, timeout=20) as response:
        return response.read()


def publisher_slug(url):
    item = urlsplit(url)
    if item.scheme == "https" and item.hostname == "www.vinnyandco.com":
        match = re.fullmatch(r"/p/([a-z0-9][a-z0-9-]*)/?", item.path)
        if match:
            return match.group(1)
    return None


def load_feed(xml, label):
    rows = []
    for item in ET.fromstring(xml).findall("./channel/item"):
        href = item.findtext("link", "").strip()
        title = item.findtext("title", "").strip()
        if not href.startswith("https://") or not title:
            continue
        description = item.findtext("description", "")
        body = item.findtext(CONTENT, "")
        date = item.findtext("pubDate")
        row = {
            "href": href,
            "title": title,
            "kind": "Episode show notes",
            "source": label,
            "scope": "Published show notes",
            "text": plain(body or description),
            "date": parsedate_to_datetime(date).date().isoformat() if date else "",
        }
        if label == "Substack":
            slug = publisher_slug(href)
            if not slug:
                continue
            row["href"] = f"{PUBLISHER}/p/{slug}"
            row["person"] = item.findtext(AUTHOR, "")
            text = plain(body)
            if text and not LOCKED.search(body) and not re.search(r"\bRead more\s*$", text, re.I):
                row.update(kind="Substack post", scope="Public feed text", text=text)
            else:
                preview = re.sub(r"\s*Read more\s*$", "", text, flags=re.I) or plain(description)
                row.update(kind="Substack excerpt", scope="Public preview only", text=preview)
        if row["text"]:
            rows.append(row)
    return rows


def import_posts(archive, approval_file, listed_slugs):
    approved = set(approval_file.read_text().split()) & listed_slugs
    if not approved:
        raise ValueError("No explicitly approved export slugs match the public sitemap")
    rows = {}
    with zipfile.ZipFile(archive) as source:
        entries = [name for name in source.namelist() if PurePosixPath(name).name == "posts.csv"]
        if len(entries) != 1:
            raise ValueError("Expected one posts.csv in the Substack export")
        csv_path = PurePosixPath(entries[0])
        with source.open(str(csv_path)) as data:
            posts = list(csv.DictReader(io.TextIOWrapper(data, encoding="utf-8-sig", newline="")))
        for post in posts:
            filename = PurePosixPath(post.get("post_id") or "")
            slug = re.sub(r"^\d+\.", "", filename.name)
            if slug not in approved or not post.get("post_date"):
                continue
            if (post.get("audience") or "").lower() not in {"", "everyone", "public"}:
                continue
            if (post.get("is_published") or "").lower() in {"false", "0", "no"}:
                continue
            html_path = csv_path.parent / "posts" / (filename.name + ".html")
            try:
                info = source.getinfo(str(html_path))
            except KeyError:
                continue
            if info.file_size > 2_000_000:
                raise ValueError(f"Oversized post body: {slug}")
            body = source.read(info).decode("utf-8")
            if LOCKED.search(body) or not plain(body).strip():
                continue
            href = f"{PUBLISHER}/p/{slug}"
            rows[href] = {
                "href": href,
                "title": post.get("title") or slug.replace("-", " "),
                "kind": "Substack post",
                "source": "Substack",
                "scope": "Approved public export text",
                "text": plain(body),
                "date": post["post_date"][:10],
            }
    return rows


def build(args):
    sitemap = ET.fromstring(read_url(PUBLISHER + "/sitemap.xml"))
    slugs = {slug for loc in sitemap.findall(".//{*}loc") if (slug := publisher_slug(loc.text))}
    rows = {}
    counts = {}
    for label, url in FEEDS.items():
        feed = load_feed(read_url(url), label)
        counts[label] = len(feed)
        for row in feed:
            rows.setdefault(row["href"], row)
    if args.substack_export:
        rows.update(import_posts(args.substack_export, args.approved_posts, slugs))

    substack_with_text = sum(row["kind"] == "Substack post" for row in rows.values())
    link_only = 0
    for slug in sorted(slugs):
        href = f"{PUBLISHER}/p/{slug}"
        if href in rows:
            continue
        link_only += 1
        rows[href] = {
            "href": href,
            "title": unquote(slug).replace("-", " "),
            "kind": "Substack listing",
            "source": "Substack",
            "scope": "Link only; title inferred from the public URL",
            "text": "",
        }

    output = {"coverage": {
        "substackSitemapPosts": len(slugs),
        "substackBodies": substack_with_text,
        "substackLinkOnly": link_only,
        "substackExcerpts": sum(row["kind"] == "Substack excerpt" for row in rows.values()),
        "feedEntries": counts,
    }, "entries": list(rows.values())}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    temporary = args.output.with_suffix(".tmp")
    temporary.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n")
    temporary.replace(args.output)
    print(json.dumps(output["coverage"]))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "src/data/public-archive.json")
    parser.add_argument("--substack-export", type=Path)
    parser.add_argument("--approved-posts", type=Path, help="One publicly approved post slug per line.")
    arguments = parser.parse_args()
    if bool(arguments.substack_export) != bool(arguments.approved_posts):
        parser.error("--substack-export and --approved-posts must be used together")
    build(arguments)
