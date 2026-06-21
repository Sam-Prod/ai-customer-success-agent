const state = {
  context: null,
  mode: "page"
};

const fallbackContext = {
  title: "Example customer page",
  host: "demo.local",
  url: "https://demo.local/customer/northstar-retail",
  selection: "",
  headings: ["Northstar Retail", "Renewal summary", "Open support tickets"],
  metaDescription: "Sample customer account page",
  visibleText:
    "Northstar Retail renewal is upcoming. There are open SSO tickets, lower admin usage, and a sponsor check-in requested by the customer success manager.",
  capturedAt: new Date().toISOString()
};

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function scoreContext(context) {
  const text = `${context.title} ${context.selection} ${context.headings.join(" ")} ${context.visibleText}`.toLowerCase();
  const riskTerms = ["risk", "renewal", "churn", "blocked", "ticket", "escalat", "issue", "cancel", "delay", "legal"];
  const growthTerms = ["expansion", "upgrade", "pricing", "proposal", "usage", "adoption", "pilot", "enterprise"];
  const supportTerms = ["support", "case", "bug", "error", "incident", "sla", "implementation"];

  const risk = riskTerms.filter((term) => text.includes(term)).length;
  const growth = growthTerms.filter((term) => text.includes(term)).length;
  const support = supportTerms.filter((term) => text.includes(term)).length;

  return {
    risk,
    growth,
    support,
    riskLabel: risk >= 4 ? "High" : risk >= 2 ? "Medium" : "Low",
    intentLabel: growth >= 3 ? "Expansion" : growth >= 1 ? "Engaged" : "Unknown",
    actionLabel: risk >= 3 ? "Save" : growth >= 2 ? "Grow" : "Review"
  };
}

function getBestText(context) {
  if (state.mode === "selection" && context.selection) return context.selection;
  return context.selection || context.metaDescription || context.visibleText || context.title;
}

function render() {
  const context = state.context || fallbackContext;
  const score = scoreContext(context);
  const bestText = getBestText(context);
  const summaryText = bestText.slice(0, 360);

  document.querySelector("#pageTitle").textContent = context.title || context.host || "Captured page";
  document.querySelector("#pageUrl").textContent = context.url || "";
  document.querySelector("#siteSummary").textContent = context.host
    ? `Reading context from ${context.host}.`
    : "Open this panel on a CRM, support, or customer page to capture context.";
  document.querySelector("#siteBadge").textContent = context.host ? "Captured" : "Waiting";
  document.querySelector("#siteBadge").classList.toggle("active", Boolean(context.host));

  document.querySelector("#riskValue").textContent = score.riskLabel;
  document.querySelector("#intentValue").textContent = score.intentLabel;
  document.querySelector("#actionValue").textContent = score.actionLabel;

  document.querySelector("#briefText").textContent =
    score.actionLabel === "Save"
      ? `This page shows possible renewal or implementation risk. Prioritize a sponsor check-in, confirm open blockers, and turn the visible context into a short recovery plan. Context: ${summaryText}`
      : score.actionLabel === "Grow"
        ? `This page contains expansion or adoption signals. Prepare a value recap, identify the next stakeholder, and propose a focused growth conversation. Context: ${summaryText}`
        : `Review this page for account health, stakeholder activity, and open follow-ups. The visible context is enough to create a concise customer success brief. Context: ${summaryText}`;

  document.querySelector("#signalList").innerHTML = [
    ["Page", context.host || "No host captured"],
    ["Headings", context.headings.length ? context.headings.join(" | ") : "No headings found"],
    ["Selection", context.selection ? context.selection.slice(0, 240) : "No selected text captured"],
    ["Visible text", context.visibleText ? `${context.visibleText.length} characters sampled` : "No visible body text sampled"]
  ]
    .map(([label, value]) => `<li><strong>${label}</strong><span>${value}</span></li>`)
    .join("");

  buildDraft();
}

function buildDraft() {
  const context = state.context || fallbackContext;
  const score = scoreContext(context);
  const tone = document.querySelector("#toneSelect").value;
  const greeting = tone === "warm" ? "Hi there," : tone === "direct" ? "Hello," : "Hi team,";
  const closer =
    tone === "warm"
      ? "Happy to make this easy to review and turn it into a clear next step."
      : tone === "direct"
        ? "Please confirm the owner and I will send a focused plan with dates."
        : "I will keep this concise and tied to the business outcome.";
  const source = getBestText(context).slice(0, 420);

  document.querySelector("#draftText").value = `${greeting}

I reviewed the current customer context from ${context.host || "this page"}. The signal reads as ${score.riskLabel.toLowerCase()} risk with ${score.intentLabel.toLowerCase()} intent.

Recommended next step: ${
    score.actionLabel === "Save"
      ? "schedule a sponsor alignment, confirm blockers, and create a short recovery plan"
      : score.actionLabel === "Grow"
        ? "prepare an expansion brief and invite the next stakeholder group"
        : "review account health and identify the next customer-facing follow-up"
  }.

Source context: ${source}

${closer}`;
}

window.addEventListener("message", (event) => {
  if (event.data?.source !== "ai-cs-agent-extension" || event.data?.type !== "PAGE_CONTEXT") return;
  state.context = event.data.payload;
  state.mode = "page";
  render();
});

document.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-view]");
  if (tab) {
    document.querySelectorAll(".tab").forEach((button) => button.classList.toggle("active", button === tab));
    document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === `${tab.dataset.view}View`));
  }
});

document.querySelector("#useSelection").addEventListener("click", () => {
  if (!state.context?.selection) {
    showToast("Select text on the page, then refresh context.");
    return;
  }
  state.mode = "selection";
  render();
  showToast("Selected text applied.");
});

document.querySelector("#analyzePage").addEventListener("click", () => {
  state.mode = "page";
  render();
  showToast("Page context analyzed.");
});

document.querySelector("#toneSelect").addEventListener("change", buildDraft);

document.querySelector("#copyDraft").addEventListener("click", async () => {
  const draft = document.querySelector("#draftText").value;
  await navigator.clipboard.writeText(draft);
  showToast("Draft copied.");
});

render();
