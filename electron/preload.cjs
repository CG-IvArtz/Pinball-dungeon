// Puente seguro entre el juego y el escritorio. El juego funciona igual sin él (navegador).
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pdm', {
  desktop: true,
  save: {
    readAll: () => ipcRenderer.sendSync('save:readAll'),
    write: (k, v) => ipcRenderer.sendSync('save:write', k, v),
    remove: k => ipcRenderer.sendSync('save:remove', k),
  },
  steam: {
    available: () => ipcRenderer.sendSync('steam:available'),
    achievement: id => ipcRenderer.send('steam:achievement', id),
  },
});
