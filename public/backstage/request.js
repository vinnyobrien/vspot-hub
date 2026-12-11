(() => {
  const requestForm = document.querySelector("form[data-request-kind]");
  if (requestForm) {
    requestForm.addEventListener("submit", () => {
      const kind = requestForm.dataset.requestKind;
      const data = {};
      new FormData(requestForm).forEach((value, key) => {
        if (key !== "form-name" && key !== "bot-field" && typeof value === "string" && value.trim()) data[key] = value.trim();
      });
      try {
        sessionStorage.setItem("vspot:request-pass:" + kind, JSON.stringify(data));
      } catch {
        // The form still submits if browser storage is unavailable.
      }
    });
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const kind = params.get("type");
  const config = {
    guest: {
      title: "Guest application",
      back: "/guest/",
      fields: [
        ["name", "Your name"],
        ["email", "Email"],
        ["company", "Company / what you do"],
        ["show", "Show"],
        ["pitch", "The story you’d tell"],
        ["links", "Links"]
      ]
    },
    partner: {
      title: "Partner enquiry",
      back: "/sponsors/#partner-enquiry",
      fields: [
        ["name", "Your name"],
        ["email", "Email"],
        ["company", "Company"],
        ["opportunity", "Partnership interest"],
        ["goal", "What you want the partnership to do"],
        ["timing", "Timing"],
        ["notes", "Additional notes"]
      ]
    }
  }[kind];

  const intro = document.getElementById("pass-intro");
  const details = document.getElementById("request-details");
  const empty = document.getElementById("empty-note");
  const back = document.getElementById("back-link");
  if (!config) {
    intro.textContent = "Choose the guest or partner route below to start an enquiry and create a pass.";
    empty.textContent = "No request type was supplied.";
    return;
  }

  document.title = config.title + " | Your Backstage Pass | V-Spot Media";
  back.href = config.back;
  back.textContent = kind === "guest" ? "Return to the guest application" : "Return to partner options";
  const storageKey = "vspot:request-pass:" + kind;
  let submitted = null;
  try {
    submitted = JSON.parse(sessionStorage.getItem(storageKey) || "null");
  } catch {
    submitted = null;
  }

  if (!submitted || typeof submitted !== "object") {
    intro.textContent = "Your " + config.title.toLowerCase() + " pass is ready.";
    empty.textContent = "There’s no saved detail preview in this browser session. If you just submitted the form, your request has been sent to The V-Spot desk.";
    return;
  }

  intro.textContent = "Here’s the " + config.title.toLowerCase() + " information you sent. Keep this pass handy if you want to check your brief.";
  empty.hidden = true;
  config.fields.forEach(([key, label]) => {
    const value = submitted[key];
    if (!value) return;
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    details.append(term, description);
  });
})();
