
//Now that the workflow is published, always use the production URL:
// the test URL is only needed when you want live step-by-step debugging inside the n8n editor
//  test URL: 'https://katele22.app.n8n.cloud/webhook-test/save-clip'

const WEBHOOK_URL = 'https://katele22.app.n8n.cloud/webhook-test/save-clip';

// Open side panel on toolbar click
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

