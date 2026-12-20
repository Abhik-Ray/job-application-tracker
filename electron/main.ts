import { app, BrowserWindow, shell } from 'electron'
import path from 'node:path'

function createWindow() {
  const win = new BrowserWindow({ width: 1200, height: 800, autoHideMenuBar: true })
  // Job links open in the system browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url)
    return { action: 'deny' }
  })
  if (process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL)
  else win.loadFile(path.join(import.meta.dirname, '../dist/index.html'))
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => app.quit())
