import { app, ipcMain, shell } from 'electron'
import fs from 'node:fs'
import path from 'node:path'

// Dev gets its own file so testing never touches real data.
const file = path.join(app.getPath('documents'), 'Job Tracker', app.isPackaged ? 'applications.json' : 'applications-dev.json')

function read() {
  try {
    return fs.readFileSync(file, 'utf8')
  } catch (e) {
    // Only a missing file means "first run"; any other failure must not look like empty data.
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw e
  }
}

ipcMain.handle('app:info', () => ({
  version: app.getVersion(),
  electron: process.versions.electron,
  chrome: process.versions.chrome,
  dataFile: file,
}))

ipcMain.handle('app:showDataFile', () => (fs.existsSync(file) ? shell.showItemInFolder(file) : shell.openPath(path.dirname(file))))

ipcMain.handle('data:load', () => ({ path: file, json: read() }))

ipcMain.handle('data:save', (_e, json: string) => {
  const previous = read()
  if (previous === json) return
  fs.mkdirSync(path.dirname(file), { recursive: true })
  // Write aside, then swap in: a crash can't leave a half-written file.
  fs.writeFileSync(file + '.tmp', json, { flush: true })
  if (previous !== null) fs.copyFileSync(file, file + '.bak')
  fs.renameSync(file + '.tmp', file)
})
