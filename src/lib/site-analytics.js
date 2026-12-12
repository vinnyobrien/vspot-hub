const host = 'thevspotnews.com';
const key = 'vspot-analytics-v1';
const platformDomains = {
  'youtube.com':'youtube','youtu.be':'youtube','spotify.com':'spotify','substack.com':'substack',
  'vinnyandco.com':'substack','linkedin.com':'linkedin','x.com':'x','twitter.com':'x',
  'tiktok.com':'tiktok','amazon.ca':'amazon_music','amazon.com':'amazon_music',
  'calendly.com':'calendly','camptralee.com':'camp_tralee'
};
const placements = new Set(['header','footer','main','article']);
const cta = {
  '/subscribe/':'newsletter','/sponsors/':'sponsor','/guest/':'guest',
  '/book/':'booking','/speaking/':'speaking','/consulting/':'consulting'
};
// These labels identify authored public CTAs, never user inputs or complete URLs.
const sponsorLinkIds = new Map([
  ['sponsor_camp_tralee', 'camp_tralee'],
  ['sponsor_live_quiz_hero', 'live_quiz'],
  ['sponsor_live_quiz_package', 'live_quiz'],
  ['sponsor_vspot_media_rate_card', 'vspot_media'],
  ['sponsor_vspot_media_home', 'vspot_media']
]);
const campaigns = {
  utm_source:'campaign_source', utm_medium:'campaign_medium', utm_campaign:'campaign_name',
  utm_id:'campaign_id', utm_content:'campaign_content'
};
const media = new Set(['email','social','referral','video','audio','qr','test']);
const tokens = /^[a-z][a-z0-9_-]{0,59}$/;
const pathForAnalytics = /^\/(?:[a-z0-9_-]+\/)*$/;
const privatePath = /^\/(?:ask|backstage|diagnostic|welcome|api)(?:\/|$)/;
export function campaignFields(params) {
  const valid = Object.fromEntries(Object.entries(campaigns).flatMap(([urlKey, field]) => {
    const value = params.get(urlKey);
    return value && tokens.test(value) ? [[field, value]] : [];
  }));
  return valid.campaign_source && media.has(valid.campaign_medium) && valid.campaign_name ? valid : {};
}
export function eventForLink(raw, placement='main', authoredId='') {
  let link;
  try { link = new URL(raw, 'https://' + host); } catch { return null; }
  const place = placements.has(placement) ? placement : 'main';
  const track = sponsorLinkIds.get(authoredId);
  const local = link.protocol === 'https:' && [host, 'www.' + host].includes(link.hostname);
  const sponsorDest = local && link.pathname === '/sponsors/';
  const isMatchingSponsorLink =
    (authoredId === 'sponsor_camp_tralee' && local && link.pathname === '/backstage/partner/') ||
    (track === 'live_quiz' && sponsorDest && link.searchParams.get('interest') === 'hignfy') ||
    (authoredId === 'sponsor_vspot_media_home' && sponsorDest && link.hash === '#partner-enquiry') ||
    (authoredId === 'sponsor_vspot_media_rate_card' && link.protocol === 'mailto:' && link.pathname === 'vinny@vinnyandco.com');
  if (track && isMatchingSponsorLink) return ['cta_click', {
    destination_type:'sponsor', link_placement:place, link_id:authoredId, sponsor_track:track
  }];
  if (!['http:','https:'].includes(link.protocol)) return null;
  if ([host, 'www.' + host].includes(link.hostname)) {
    const destination = cta[link.pathname.replace(/\/?$/, '/')];
    return destination ? ['cta_click', { destination_type:destination, link_placement:place }] : null;
  }
  const platform = Object.entries(platformDomains).find(([domain]) =>
    link.hostname === domain || link.hostname.endsWith('.' + domain))?.[1];
  if (!platform) return null;
  return ['outbound_click', {
    destination_type:platform === 'substack' && /^\/subscribe\/?$/.test(link.pathname) ? 'substack_subscribe' : platform,
    link_placement:place
  }];
}
export function initAnalytics() {
  const root = document.querySelector('[data-vspot-analytics]');
  if (!root || location.hostname !== host || location.protocol !== 'https:' ||
      !pathForAnalytics.test(root.dataset.page || '') || privatePath.test(location.pathname)) return;
  const id = root.dataset.vspotAnalytics;
  if (!/^G-[A-Z0-9]{6,20}$/.test(id || '')) return;
  const settings = document.querySelector('[data-vspot-analytics-settings]');
  const allow = root.querySelector('[data-choice="yes"]');
  const deny = root.querySelector('[data-choice="no"]');
  if (!settings || !allow || !deny) return;
  const disable = 'ga-disable-' + id;
  const get = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = value => { try { localStorage.setItem(key, value); } catch {} };
  const currentPage = 'https://' + host + root.dataset.page;
  let referrer = '';
  try {
    const ref = new URL(document.referrer);
    if (ref.protocol === 'https:' || ref.protocol === 'http:') referrer = ref.origin;
  } catch {}
  let active = false;
  const enable = () => {
    if (active) return;
    active = true;
    window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, {
      send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
      page_location:currentPage, page_referrer:referrer, page_title:root.dataset.page,
      ...campaignFields(new URLSearchParams(location.search))
    });
    window.gtag('event','page_view',{send_to:id});
    const loader = document.createElement('script');
    loader.async = true;
    loader.referrerPolicy = 'origin';
    loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(loader);
  };
  const update = open => {
    root.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  };
  const removeCookies = () => {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (!/^_ga(?:_[A-Z0-9]+)?$/i.test(name)) continue;
      document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + host + '; Secure; SameSite=Lax';
    }
  };
  settings.addEventListener('click', () => {
    update(root.hidden);
    if (!root.hidden) allow.focus();
  });
  allow.addEventListener('click', () => { save('yes'); enable(); update(false); settings.focus(); });
  deny.addEventListener('click', () => {
    const wasActive = active;
    window[disable] = true;
    active = false;
    save('no');
    if (wasActive || get() === 'no') removeCookies();
    update(false);
    settings.focus();
    if (wasActive) location.reload();
  });
  window.addEventListener('storage', event => {
    if (event.key === key && event.newValue !== 'yes' && active) {
      window[disable] = true;
      active = false;
      removeCookies();
      location.reload();
    }
  });
  settings.hidden = false;
  const preference = get();
  if (preference === 'yes') enable();
  else if (preference !== 'no') update(true);

  const emit = (event, fields) => {
    if (active) window.gtag('event', event, { ...fields, send_to:id });
  };
  document.addEventListener('click', event => {
    const link = event.target instanceof Element && event.target.closest('a[href]');
    if (!active || !link) return;
    const placement = link.closest('header') ? 'header' : link.closest('footer') ? 'footer' :
      link.closest('article') ? 'article' : 'main';
    const result = eventForLink(link.href, placement, link.dataset.analyticsLink);
    if (result) emit(...result);
  }, {capture:true, passive:true});
  const played = new WeakSet();
  document.addEventListener('playing', event => {
    const player = event.target;
    if (!active || !(player instanceof HTMLMediaElement) || played.has(player)) return;
    played.add(player);
    emit('media_start', { media_type: player.tagName === 'AUDIO' ? 'audio' : 'video' });
  }, true);
}
