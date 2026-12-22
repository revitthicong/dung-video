// Cầu nối để giao diện đọc ảnh trong hai thư mục người dùng đã chọn
const { contextBridge, ipcRenderer: r } = require('electron');
contextBridge.exposeInMainWorld('dvFolders', { list: () => r.invoke('fd:list'), pick: k => r.invoke('fd:pick', k), make: name => r.invoke('fd:make', name), open: k => r.invoke('fd:open', k), read: (k, n) => r.invoke('fd:read', k, n) });
