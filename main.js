const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const Database = require('better-sqlite3');

// ---------- Database setup ----------
const dbPath = path.join(app.getPath('userData'), 'luna.db');
const db = new Database(dbPath);
db.exec(fs.readFileSync(path.join(__dirname, 'db', 'schema.sql'), 'utf8'));

// Ensure a default conversation + user row exist
const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
if (userCount === 0) {
  db.prepare('INSERT INTO users (name, assistant_name) VALUES (?, ?)').run('Friend', 'Luna');
}
let currentConversationId = db.prepare('SELECT id FROM conversations ORDER BY id DESC LIMIT 1').get()?.id;
if (!currentConversationId) {
  const res = db.prepare('INSERT INTO conversations (title) VALUES (?)').run('New chat');
  currentConversationId = res.lastInsertRowid;
}

// ---------- Ollama local model call (streaming) ----------
const OLLAMA_HOST = '127.0.0.1';
const OLLAMA_PORT = 11434;
const OLLAMA_MODEL = process.env.LUNA_MODEL || 'llama3.2:3b';

function buildMemoryContext() {
  const rows = db.prepare('SELECT type, key, value FROM memory ORDER BY relevance_score DESC LIMIT 8').all();
  if (rows.length === 0) return 'No memories stored yet.';
  return rows.map(r => `- (${r.type}) ${r.key}: ${r.value}`).join('\n');
}

function systemPrompt() {
  const user = db.prepare('SELECT * FROM users ORDER BY id LIMIT 1').get();
  return `You are ${user.assistant_name}, a private, local-first AI assistant running entirely ` +
    `on the user's own computer. The user's name is ${user.name}. Be warm, concise, and honest ` +
    `about your limits. Relevant remembered facts:\n${buildMemoryContext()}\n` +
    `Never claim a file/system action happened unless the app tells you it executed. ` +
    `If the user asks you to find, organize, move, rename or summarize files, respond naturally ` +
    `and mention that you'll ask permission first — the app handles the actual action separately.`;
}

function streamChat(win, conversationId, userMessage) {
  db.prepare('INSERT INTO messages (conversation_id, role, content) VALUES (?,?,?)')
    .run(conversationId, 'user', userMessage);

  const history = db.prepare('SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY id')
    .all(conversationId);

  const messages = [{ role: 'system', content: systemPrompt() }, ...history];

  const payload = JSON.stringify({ model: OLLAMA_MODEL, messages, stream: true });

  const req = http.request({
    host: OLLAMA_HOST,
    port: OLLAMA_PORT,
    path: '/api/chat',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
  }, (res) => {
    let full = '';
    res.setEncoding('utf8');
    res.on('data', (chunk) => {
      chunk.split('\n').filter(Boolean).forEach(line => {
        try {
          const json = JSON.parse(line);
          const token = json.message?.content || '';
          full += token;
          win.webContents.send('chat:token', token);
        } catch (e) { /* ignore partial line */ }
      });
    });
    res.on('end', () => {
      db.prepare('INSERT INTO messages (conversation_id, role, content) VALUES (?,?,?)')
        .run(conversationId, 'assistant', full);
      win.webContents.send('chat:done', full);
    });
  });

  req.on('error', (err) => {
    win.webContents.send('chat:error',
      `Could not reach the local Ollama runtime at ${OLLAMA_HOST}:${OLLAMA_PORT}. ` +
      `Is Ollama installed and running ("ollama serve"), and is the model "${OLLAMA_MODEL}" pulled ` +
      `("ollama pull ${OLLAMA_MODEL}")? Error: ${err.message}`);
  });

  req.write(payload);
  req.end();
}

// ---------- Automation: file search (with permission gate) ----------
function searchFiles(query, rootDir) {
  const results = [];
  const stack = [rootDir];
  const q = query.toLowerCase();
  while (stack.length && results.length < 20) {
    const dir = stack.pop();
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { continue; }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (stack.length < 500) stack.push(full);
      } else if (entry.name.toLowerCase().includes(q)) {
        results.push(full);
      }
    }
  }
  return results;
}

// ---------- IPC handlers ----------
ipcMain.handle('chat:send', async (event, message) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  streamChat(win, currentConversationId, message);
  return true;
});

ipcMain.handle('memory:list', () => {
  return db.prepare('SELECT * FROM memory ORDER BY relevance_score DESC, id DESC').all();
});

ipcMain.handle('memory:add', (event, { type, key, value }) => {
  db.prepare('INSERT INTO memory (type, key, value) VALUES (?,?,?)').run(type, key, value);
  return db.prepare('SELECT * FROM memory ORDER BY id DESC').all();
});

ipcMain.handle('memory:delete', (event, id) => {
  db.prepare('DELETE FROM memory WHERE id = ?').run(id);
  return true;
});

ipcMain.handle('permissions:get', () => {
  return db.prepare('SELECT * FROM permissions').all();
});

ipcMain.handle('permissions:grant', (event, category) => {
  db.prepare(`INSERT INTO permissions (category, granted, granted_at) VALUES (?, 1, CURRENT_TIMESTAMP)
              ON CONFLICT(category) DO UPDATE SET granted = 1, granted_at = CURRENT_TIMESTAMP`).run(category);
  return true;
});

ipcMain.handle('automation:request-file-search', async (event, { query }) => {
  // This is the "ask permission" step, shown as a native dialog for the starter app.
  const win = BrowserWindow.fromWebContents(event.sender);
  const homeDir = app.getPath('home');
  const { response } = await dialog.showMessageBox(win, {
    type: 'question',
    buttons: ['Deny', 'Allow Once'],
    defaultId: 1,
    cancelId: 0,
    title: 'Luna wants to search your files',
    message: `Luna wants to: search your Home folder for files matching "${query}"`,
    detail: 'This is a read-only action. No files will be modified or deleted.'
  });

  const approved = response === 1;
  db.prepare('INSERT INTO automation_logs (action_type, parameters, status) VALUES (?,?,?)')
    .run('find_file', JSON.stringify({ query }), approved ? 'approved' : 'denied');

  if (!approved) return { approved: false, results: [] };

  const results = searchFiles(query, homeDir);
  db.prepare('INSERT INTO automation_logs (action_type, parameters, status) VALUES (?,?,?)')
    .run('find_file', JSON.stringify({ query, count: results.length }), 'completed');

  return { approved: true, results };
});

ipcMain.handle('automation:open-file', (event, filePath) => {
  shell.showItemInFolder(filePath);
  return true;
});

ipcMain.handle('automation:logs', () => {
  return db.prepare('SELECT * FROM automation_logs ORDER BY id DESC LIMIT 50').all();
});

// ---------- Window ----------
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#0f1115',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
