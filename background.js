
// Open side panel on toolbar click
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

// Global keyboard shortcuts -> forward to side panel
chrome.commands.onCommand.addListener((command) => {
  const target = command === 'capture-job-title' ? 'job-title'
               : command === 'capture-keywords'   ? 'keywords'
               : null;
  if (target) {
    chrome.runtime.sendMessage({ action: 'capture', target });
  }
});

