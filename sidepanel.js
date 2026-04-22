// SWITCH URLs HERE:
// While testing in n8n editor (click "Listen for test event"):
const WEBHOOK_URL = 'https://katele22.app.n8n.cloud/webhook-test/save-clip';
// Once workflow is Published (in n8n), switch to:
// const WEBHOOK_URL = 'https://katele22.app.n8n.cloud/webhook/save-clip';

const previewBox = document.getElementById('preview-box');
const sendBtn = document.getElementById('sendBtn');
const statusEl = document.getElementById('status');

async function getSelection() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return { text: '', url: '' };
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.getSelection().toString().trim()
    });
    return { text: results?.[0]?.result || '', url: tab.url };
  } catch {
    return { text: '', url: '' };
  }
}

// Live preview of selected text
let lastText = '';
setInterval(async () => {
  const { text } = await getSelection();
  if (text === lastText) return;
  lastText = text;
  if (text) {
    previewBox.textContent = text;
    previewBox.classList.remove('empty');
  } else {
    previewBox.textContent = 'No text selected yet.';
    previewBox.classList.add('empty');
  }
}, 500);

sendBtn.addEventListener('click', async () => {
  const { text, url } = await getSelection();
  if (!text) {
    setStatus('Select some text on the page first.', 'error');
    return;
  }

  sendBtn.disabled = true;
  setStatus('Sending…', '');

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, url })
    });

    const body = await response.text();
    console.log('Status:', response.status, '| Body:', body);

    if (response.ok) {
      setStatus('Sent successfully!', 'success');
    } else {
      setStatus('Error ' + response.status + ': ' + (body || 'Server error'), 'error');
    }
  } catch (err) {
    console.error('Network error:', err);
    setStatus('Network error: ' + err.message, 'error');
  } finally {
    sendBtn.disabled = false;
  }
});

function setStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = type;
}
