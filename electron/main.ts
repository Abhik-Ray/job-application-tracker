import { app, BrowserWindow, shell } from 'electron'
import path from 'node:path'
import './dataFile.ts'
import './updater.ts'

function createWindow() {
  // public/ is copied into dist/ on build
  const icon = path.join(import.meta.dirname, process.env.VITE_DEV_SERVER_URL ? '../public/icon.png' : '../dist/icon.png')
  const win = new BrowserWindow({ width: 1200, height: 800, autoHideMenuBar: true, icon, webPreferences: { preload: path.join(import.meta.dirname, 'preload.mjs') } })
  // Job links open in the system browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url)
    return { action: 'deny' }
  })
  if (process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL)
  else win.loadFile(path.join(import.meta.dirname, '../dist/index.html'))
}

// Two instances on one data folder can break IndexedDB, so a second launch focuses the first.
if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows()
    if (win?.isMinimized()) win.restore()
    win?.focus()
  })
  app.whenReady().then(createWindow)
} else app.quit()
app.on('window-all-closed', () => app.quit())
