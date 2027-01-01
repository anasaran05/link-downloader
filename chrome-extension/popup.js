const API = 'http://localhost:4848/api/download';
const status = document.getElementById('status');
const page = document.getElementById('page');
const buttons = [...document.querySelectorAll('button')];

function show(text, kind = '') {
  status.textContent = text;
  status.className = `status ${kind}`;
}

async function currentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function run(kind) {
  buttons.forEach((b) => (b.disabled = true));
  show(kind === 'transcript' ? 'Getting transcript...' : 'Downloading video...');
  try {
    const tab = await currentTab();
    if (!tab?.url) throw new Error('Open the video in this tab first.');
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url: tab.url, kind, lang: document.getElementById('lang').value || undefined }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    show(`Saved to Downloads: ${data.file}`, 'ok');
  } catch (e) {
    const notRunning = e instanceof TypeError;
    show(notRunning ? 'The Link Downloader app is not running. Start it first.' : e.message, 'error');
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
}

currentTab().then((tab) => {
  if (!tab?.url) return (page.textContent = 'No page open');
  page.textContent = tab.title || new URL(tab.url).hostname;
  page.title = tab.url;
});

document.getElementById('transcript').addEventListener('click', () => run('transcript'));
document.getElementById('video').addEventListener('click', () => run('media'));
