(() => {
  const ROOT_ID = "ai-cs-agent-extension-root";
  const PANEL_WIDTH = 430;

  if (document.getElementById(ROOT_ID)) return;

  const rootHost = document.createElement("div");
  rootHost.id = ROOT_ID;
  document.documentElement.appendChild(rootHost);

  const shadow = rootHost.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = `
    :host {
      all: initial;
      color-scheme: light;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .launcher {
      align-items: center;
      background: #17201f;
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 999px;
      bottom: 22px;
      box-shadow: 0 16px 38px rgba(23, 32, 31, 0.24);
      color: #fff;
      display: inline-flex;
      gap: 9px;
      min-height: 48px;
      padding: 0 16px 0 10px;
      position: fixed;
      right: 22px;
      z-index: 2147483647;
      font: 750 14px/1 Inter, ui-sans-serif, system-ui, sans-serif;
      cursor: pointer;
    }

    .launcher-mark {
      background: linear-gradient(135deg, #12a39a, #e08c55);
      border-radius: 50%;
      display: grid;
      height: 32px;
      place-items: center;
      width: 32px;
      font-weight: 900;
    }

    .panel {
      background: #fff;
      border: 1px solid rgba(23, 32, 31, 0.14);
      border-radius: 8px;
      bottom: 84px;
      box-shadow: 0 24px 80px rgba(23, 32, 31, 0.28);
      display: none;
      height: min(760px, calc(100vh - 112px));
      overflow: hidden;
      position: fixed;
      right: 22px;
      width: min(${PANEL_WIDTH}px, calc(100vw - 28px));
      z-index: 2147483647;
    }

    .panel.open {
      display: block;
    }

    .panel-bar {
      align-items: center;
      background: #17201f;
      color: #fff;
      display: flex;
      height: 44px;
      justify-content: space-between;
      padding: 0 8px 0 14px;
    }

    .panel-title {
      font: 800 13px/1 Inter, ui-sans-serif, system-ui, sans-serif;
    }

    .panel-actions {
      display: flex;
      gap: 4px;
    }

    .panel-actions button {
      background: rgba(255, 255, 255, 0.1);
      border: 0;
      border-radius: 6px;
      color: #fff;
      cursor: pointer;
      height: 30px;
      width: 30px;
      font: 800 16px/1 Inter, ui-sans-serif, system-ui, sans-serif;
    }

    iframe {
      border: 0;
      display: block;
      height: calc(100% - 44px);
      width: 100%;
    }

    @media (max-width: 520px) {
      .launcher {
        bottom: 14px;
        right: 14px;
      }

      .panel {
        bottom: 76px;
        right: 14px;
        width: calc(100vw - 28px);
      }
    }
  `;

  const launcher = document.createElement("button");
  launcher.className = "launcher";
  launcher.type = "button";
  launcher.title = "Open AI Customer Success Agent";
  launcher.innerHTML = `<span class="launcher-mark">A</span><span>AI CS Agent</span>`;

  const panel = document.createElement("section");
  panel.className = "panel";
  panel.setAttribute("aria-label", "AI Customer Success Agent");
  panel.innerHTML = `
    <div class="panel-bar">
      <span class="panel-title">AI Customer Success Agent</span>
      <div class="panel-actions">
        <button type="button" class="refresh" title="Refresh page context">↻</button>
        <button type="button" class="close" title="Close panel">×</button>
      </div>
    </div>
    <iframe title="AI Customer Success Agent panel" src="${chrome.runtime.getURL("panel.html")}"></iframe>
  `;

  shadow.append(style, launcher, panel);

  const frame = panel.querySelector("iframe");
  const refreshButton = panel.querySelector(".refresh");
  const closeButton = panel.querySelector(".close");

  function getPageContext() {
    const selection = String(window.getSelection?.() || "").trim();
    const headings = Array.from(document.querySelectorAll("h1, h2, h3"))
      .map((node) => node.textContent.trim())
      .filter(Boolean)
      .slice(0, 8);
    const metaDescription =
      document.querySelector('meta[name="description"]')?.getAttribute("content") ||
      document.querySelector('meta[property="og:description"]')?.getAttribute("content") ||
      "";
    const visibleText = document.body?.innerText?.replace(/\s+/g, " ").trim().slice(0, 2500) || "";

    return {
      url: location.href,
      host: location.host,
      title: document.title || location.host,
      selection,
      headings,
      metaDescription,
      visibleText,
      capturedAt: new Date().toISOString()
    };
  }

  function sendContext() {
    frame.contentWindow?.postMessage(
      {
        source: "ai-cs-agent-extension",
        type: "PAGE_CONTEXT",
        payload: getPageContext()
      },
      "*"
    );
  }

  launcher.addEventListener("click", () => {
    panel.classList.toggle("open");
    if (panel.classList.contains("open")) {
      setTimeout(sendContext, 150);
    }
  });

  refreshButton.addEventListener("click", sendContext);
  closeButton.addEventListener("click", () => panel.classList.remove("open"));
  frame.addEventListener("load", sendContext);

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.type === "TOGGLE_AGENT") {
      panel.classList.toggle("open");
      if (panel.classList.contains("open")) setTimeout(sendContext, 150);
    }

    if (message?.type === "REFRESH_CONTEXT") {
      sendContext();
    }
  });
})();
