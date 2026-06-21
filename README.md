# AI Customer Success Agent Browser Extension

This is a ready-to-load Chrome/Edge extension. It injects a floating **AI CS Agent** button into websites and opens a customer-success panel without changing the original site code.

## Install Locally

1. Open Chrome or Edge.
2. Go to `chrome://extensions` or `edge://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select this folder:

   `C:\Users\Shweta\Documents\Codex\2026-06-21\ma\outputs\ai-cs-agent-extension`

## How To Use

1. Open any CRM, support, customer, or internal account page.
2. Click the floating **AI CS Agent** button in the bottom-right corner.
3. The panel captures visible page context: title, URL, headings, selected text, and sampled body text.
4. Use **Analyze page** or select text on the page and then use **Use selection**.
5. Open the **Draft** tab to copy a customer-ready message.

## If The Popup Says It Cannot Connect

- Reload the website tab after installing or updating the extension.
- Do not test on `chrome://`, `edge://`, Chrome Web Store, or browser settings pages. Browsers block extension injection there.
- For local `file://` pages, open `chrome://extensions`, find **AI Customer Success Agent**, click **Details**, and enable **Allow access to file URLs**.
- The popup now attempts to inject the agent on demand if the page loaded before the extension was installed.

## What This Version Does

- Adds a floating extension UI to websites.
- Opens a right-side AI CS Agent panel.
- Reads visible page context locally in the browser.
- Produces a rule-based risk, intent, and action summary.
- Creates a draft message from the captured context.

## Security Note

This frontend-only version does not include secret API keys and does not require a backend. For live AI model calls, CRM writeback, or private API integrations, add a secure backend or approved enterprise API gateway so secrets are not exposed in browser code.
