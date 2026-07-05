const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('luna', {
  sendChat: (message) => ipcRenderer.invoke('chat:send', message),
  onToken: (cb) => ipcRenderer.on('chat:token', (e, token) => cb(token)),
  onDone: (cb) => ipcRenderer.on('chat:done', (e, full) => cb(full)),
  onError: (cb) => ipcRenderer.on('chat:error', (e, msg) => cb(msg)),

  listMemory: () => ipcRenderer.invoke('memory:list'),
  addMemory: (mem) => ipcRenderer.invoke('memory:add', mem),
  deleteMemory: (id) => ipcRenderer.invoke('memory:delete', id),

  getPermissions: () => ipcRenderer.invoke('permissions:get'),
  grantPermission: (category) => ipcRenderer.invoke('permissions:grant', category),

  requestFileSearch: (query) => ipcRenderer.invoke('automation:request-file-search', { query }),
  openFile: (filePath) => ipcRenderer.invoke('automation:open-file', filePath),
  getAutomationLogs: () => ipcRenderer.invoke('automation:logs')
});
