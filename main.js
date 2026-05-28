const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')

let win

function createWindow() {
  win = new BrowserWindow({
    width: 300,
    height: 160,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    minWidth: 220,
    minHeight: 120,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  win.loadFile('index.html')
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  app.quit()
})

ipcMain.on('close-app', () => {
  app.quit()
})

ipcMain.on('minimize-app', () => {
  win.minimize()
})

ipcMain.on('set-always-on-top', (_, value) => {
  win.setAlwaysOnTop(value)
})

ipcMain.on('resize-window', (_, { width, height }) => {
  win.setSize(width, height, true)
})
