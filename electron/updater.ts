import { app, BrowserWindow, ipcMain } from 'electron'
import electronUpdater, { type UpdateInfo } from 'electron-updater'
import type { UpdateStatus } from '../src/desktop.ts'

const { autoUpdater } = electronUpdater
autoUpdater.logger = null
autoUpdater.autoInstallOnAppQuit = true // a downloaded update installs when the app closes

let status: UpdateStatus = { state: 'idle' }
const set = (s: UpdateStatus) => {
  status = s
  for (const w of BrowserWindow.getAllWindows()) w.webContents.send('update:status', s)
}

// GitHub gives release notes as HTML; older multi-release updates give a list.
const notes = (i: UpdateInfo) =>
  Array.isArray(i.releaseNotes) ? i.releaseNotes.map((n) => n.note ?? '').join('\n') : (i.releaseNotes ?? '')

autoUpdater.on('checking-for-update', () => set({ state: 'checking' }))
autoUpdater.on('update-not-available', () => set({ state: 'latest' }))
autoUpdater.on('update-available', (i) =>
  set({ state: autoUpdater.autoDownload ? 'downloading' : 'available', version: i.version, notes: notes(i), percent: 0 }),
)
autoUpdater.on('download-progress', (p) => set({ ...status, state: 'downloading', percent: Math.round(p.percent) }))
autoUpdater.on('update-downloaded', (i) => set({ state: 'ready', version: i.version, notes: notes(i) }))
autoUpdater.on('error', (e) => set({ ...status, state: 'error', message: e.message }))

ipcMain.handle('update:status', () => status)

ipcMain.handle('update:check', async (_e, download: boolean) => {
  if (!app.isPackaged) return set({ state: 'error', message: 'Updates only work in the installed app.' })
  if (['checking', 'downloading', 'ready'].includes(status.state)) return
  autoUpdater.autoDownload = download
  await autoUpdater.checkForUpdates().catch(() => {}) // failures arrive through the 'error' event
})

ipcMain.handle('update:download', () => {
  if (status.state === 'available' || status.state === 'error') autoUpdater.downloadUpdate().catch(() => {})
})

ipcMain.handle('update:install', () => {
  if (status.state === 'ready') autoUpdater.quitAndInstall(true, true) // silent install, then reopen
})
