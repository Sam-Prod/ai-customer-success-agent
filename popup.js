const statusBox = document.querySelector("#status");

function setStatus(message) {
  statusBox.textContent = message;
  statusBox.classList.add("show");
}

function isInjectableUrl(url = "") {
  return /^(https?:|file:)/.test(url);
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function sendMessage(tabId, message) {
  try {
    await chrome.tabs.sendMessage(tabId, message);
    window.close();
    return true;
  } catch {
    return false;
  }
}

async function injectContentScript(tabId) {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ["content.js"]
  });
}

async function sendToActiveTab(message) {
  const tab = await getActiveTab();

  if (!tab?.id) {
    setStatus("No active tab was found.");
    return;
  }

  if (!isInjectableUrl(tab.url)) {
    setStatus("This page blocks extensions. Open a normal website, CRM page, or local file page.");
    return;
  }

  if (await sendMessage(tab.id, message)) return;

  try {
    await injectContentScript(tab.id);
  } catch (error) {
    const isFilePage = tab.url?.startsWith("file:");
    setStatus(
      isFilePage
        ? "Chrome blocked file access. On chrome://extensions, enable 'Allow access to file URLs' for this extension."
        : "Chrome blocked injection on this page. Reload the page or try a regular website."
    );
    return;
  }

  if (!(await sendMessage(tab.id, message))) {
    setStatus("The agent could not connect to this page. Reload the page and try again.");
  }
}

document.querySelector("#toggleAgent").addEventListener("click", () => {
  sendToActiveTab({ type: "TOGGLE_AGENT" });
});

document.querySelector("#refreshContext").addEventListener("click", () => {
  sendToActiveTab({ type: "REFRESH_CONTEXT" });
});
