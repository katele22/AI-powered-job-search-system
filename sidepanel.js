// SWITCH URLs HERE:
// While testing in n8n editor (click "Listen for test event"):
//const WEBHOOK_URL = 'https://katele22.app.n8n.cloud/webhook-test/save-clip';
// Once workflow is Published (in n8n), switch to:
 const WEBHOOK_URL = 'https://katele22.app.n8n.cloud/webhook/save-clip';

const jobTitleInput = document.getElementById('job-title');
const keywordsInput = document.getElementById('keywords');
const jdLinkInput = document.getElementById('jd-link');
const sendBtn = document.getElementById('sendBtn');
const statusEl = document.getElementById('status');
const captureHint = document.getElementById('capture-hint');

// Auto-fill JD Link with the current tab URL
async function fillUrl() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.url) jdLinkInput.value = tab.url;
  } catch { /* ignore */ }
}
fillUrl();

// Capture mode: which field is currently receiving highlights
let captureTarget = null; // 'job-title' | 'keywords' | null
let lastSelection = '';

// Wire up Capture buttons
document.querySelectorAll('.capture-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    if (captureTarget === target) {
      // Toggle off
      setCaptureTarget(null);
    } else {
      setCaptureTarget(target);
    }
  });
});

function setCaptureTarget(target) {
  captureTarget = target;
  lastSelection = '';

  // Update button states and input highlight
  document.querySelectorAll('.capture-btn').forEach(b => {
    const isActive = b.dataset.target === target;
    b.classList.toggle('active', isActive);
    b.textContent = isActive
      ? '⏳ Highlight now…'
      : (b.dataset.target === 'job-title' ? 'Capture (Alt+1)' : 'Capture (Alt+2)');
  });
  document.querySelectorAll('input[type=text]').forEach(inp => {
    inp.classList.toggle('capturing', inp.id === target);
  });

  captureHint.textContent = target
    ? `Highlight text on the page — will auto-stop after capture`
    : '';
}

// Global shortcuts (Alt+1 / Alt+2) forwarded from background.js
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === 'capture' && msg.target) {
    setCaptureTarget(msg.target);
  }
});

// Capture buttons still work for mouse users
document.querySelectorAll('.capture-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    if (captureTarget === target) {
      setCaptureTarget(null);
    } else {
      setCaptureTarget(target);
    }
  });
});

async function getPageSelection() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return '';
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.getSelection().toString().trim()
    });
    return results?.[0]?.result || '';
  } catch {
    return '';
  }
}

setInterval(async () => {
  if (!captureTarget) return;
  const selected = await getPageSelection();
  if (!selected || selected === lastSelection) return;

  const input = document.getElementById(captureTarget);
  if (input.value) {
    input.value += ', ' + selected;
  } else {
    input.value = selected;
  }

  // Auto-stop after capture
  setCaptureTarget(null);
}, 500);

sendBtn.addEventListener('click', async () => {
  const jobTitle = jobTitleInput.value.trim();
  const keywords = keywordsInput.value.trim();
  const jdLink = jdLinkInput.value.trim();

  if (!jobTitle) {
    setStatus('Please enter a Job Title — Company.', 'error');
    return;
  }

  setCaptureTarget(null);
  sendBtn.disabled = true;
  setStatus('Sending…', '');

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobTitle, keywords, status: 'analyzed', jdLink })
    });

    const body = await response.text();
    console.log('Status:', response.status, '| Body:', body);

    if (response.ok) {
      setStatus('Sent successfully!', 'success');
      jobTitleInput.value = '';
      keywordsInput.value = '';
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
ff