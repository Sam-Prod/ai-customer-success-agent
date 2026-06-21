chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    aiCsAgentInstalledAt: new Date().toISOString()
  });
});
