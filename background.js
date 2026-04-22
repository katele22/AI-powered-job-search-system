
//Now that the workflow is published, always use the production URL:
// the test URL is only needed when you want live step-by-step debugging inside the n8n editor
//  test URL: 'https://katele22.app.n8n.cloud/webhook-test/save-clip'

const WEBHOOK_URL = 'https://katele22.app.n8n.cloud/webhook-test/save-clip';

// Create the right-click menu item
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "clip-to-n8n",
    title: "Send to n8n Sheet",
    contexts: ["selection"]
  });
});
// Handle the click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "clip-to-n8n") {
    const data = {
      text: info.selectionText,
      url: tab.url
    };
fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(response => {
      return response.text().then(body => {
        console.log('Status:', response.status, '| Body:', body);
        if (response.ok) {
          chrome.notifications.create({
            type: 'basic',
            iconUrl: 'https://www.google.com/favicon.ico',
            title: 'Clip sent!',
            message: 'Successfully sent to n8n (status ' + response.status + ')'
          });
        } else {
          console.error('Server error. Status:', response.status, '| Body:', body);
          chrome.notifications.create({
            type: 'basic',
            iconUrl: 'https://www.google.com/favicon.ico',
            title: 'Clip failed (status ' + response.status + ')',
            message: body || 'Server returned status ' + response.status
          });
        }
      });
    })
    .catch(error => {
      console.error('Network error:', error);
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'https://www.google.com/favicon.ico',
        title: 'Clip failed',
        message: 'Network error: ' + error.message
      });
    });
  }
});
