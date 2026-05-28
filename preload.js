const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  closeApp: () => ipcRenderer.send('close-app'),
  minimizeApp: () => ipcRenderer.send('minimize-app'),
  setAlwaysOnTop: (value) => ipcRenderer.send('set-always-on-top', value),
  resizeWindow: (width, height) => ipcRenderer.send('resize-window', { width, height })
})
