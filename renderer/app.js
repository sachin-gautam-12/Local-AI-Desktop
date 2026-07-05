// ---------- View switching ----------
document.querySelectorAll('.rail-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.rail-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`view-${btn.dataset.view}`).classList.add('active');
    if (btn.dataset.view === 'memory') refreshMemory();
    if (btn.dataset.view === 'automation') refreshLogs();
  });
});

// ---------- Chat ----------
const messagesEl = document.getElementById('messages');
const composer = document.getElementById('composer');
const chatInput = document.getElementById('chat-input');
let streamingBubble = null;

function addMessage(role, text) {
  const emptyState = messagesEl.querySelector('.empty-state');
  if (emptyState) emptyState.remove();
  const el = document.createElement('div');
  el.className = `msg ${role}`;
  el.textContent = text;
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return el;
}

async function sendMessage(text) {
  addMessage('user', text);
  streamingBubble = addMessage('assistant', '');
  await window.luna.sendChat(text);
}

composer.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = '';
  sendMessage(text);
});

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => sendMessage(chip.dataset.prompt));
});

window.luna.onToken((token) => {
  if (streamingBubble) {
    streamingBubble.textContent += token;
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }
});
window.luna.onDone(() => { streamingBubble = null; });
window.luna.onError((msg) => {
  if (streamingBubble) streamingBubble.textContent = `⚠️ ${msg}`;
  streamingBubble = null;
});

// ---------- Automation ----------
const searchBtn = document.getElementById('search-btn');
const searchResultsEl = document.getElementById('search-results');

searchBtn.addEventListener('click', async () => {
  const query = document.getElementById('search-query').value.trim();
  if (!query) return;
  searchResultsEl.innerHTML = '<li>Asking for permission...</li>';
  const { approved, results } = await window.luna.requestFileSearch(query);
  if (!approved) {
    searchResultsEl.innerHTML = '<li>Permission denied — no search performed.</li>';
    return;
  }
  if (results.length === 0) {
    searchResultsEl.innerHTML = '<li>No matching files found.</li>';
    return;
  }
  searchResultsEl.innerHTML = '';
  results.forEach(path => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = path;
    const btn = document.createElement('button');
    btn.textContent = 'Reveal';
    btn.addEventListener('click', () => window.luna.openFile(path));
    li.appendChild(span);
    li.appendChild(btn);
    searchResultsEl.appendChild(li);
  });
  refreshLogs();
});

async function refreshLogs() {
  const logs = await window.luna.getAutomationLogs();
  const el = document.getElementById('automation-logs');
  el.innerHTML = '';
  if (logs.length === 0) { el.innerHTML = '<li>No activity yet.</li>'; return; }
  logs.forEach(log => {
    const li = document.createElement('li');
    li.textContent = `${log.created_at} — ${log.action_type} (${log.status})`;
    el.appendChild(li);
  });
}

// ---------- Memory ----------
document.getElementById('mem-add-btn').addEventListener('click', async () => {
  const key = document.getElementById('mem-key').value.trim();
  const value = document.getElementById('mem-value').value.trim();
  if (!key || !value) return;
  await window.luna.addMemory({ type: 'preference', key, value });
  document.getElementById('mem-key').value = '';
  document.getElementById('mem-value').value = '';
  refreshMemory();
});

async function refreshMemory() {
  const memories = await window.luna.listMemory();
  const el = document.getElementById('memory-list');
  el.innerHTML = '';
  if (memories.length === 0) { el.innerHTML = '<li>Luna hasn\'t learned anything yet.</li>'; return; }
  memories.forEach(m => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = `[${m.type}] ${m.key}: ${m.value}`;
    const btn = document.createElement('button');
    btn.textContent = 'Delete';
    btn.addEventListener('click', async () => { await window.luna.deleteMemory(m.id); refreshMemory(); });
    li.appendChild(span);
    li.appendChild(btn);
    el.appendChild(li);
  });
}

// ---------- Privacy ----------
document.getElementById('grant-files-btn').addEventListener('click', async () => {
  await window.luna.grantPermission('files');
  document.getElementById('security-summary').textContent = 'Files permission granted. All processing remains local.';
});
