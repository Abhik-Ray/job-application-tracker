// One-off: renders public/favicon.svg to a 512px PNG for the Electron window icon (BrowserWindow can't use SVG).
import { app, BrowserWindow } from 'electron'
import fs from 'node:fs'
const [svgPath, outPath] = process.argv.slice(-2)
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 512, height: 512, show: false, transparent: true, frame: false, webPreferences: { offscreen: true } })
  let done = false
  win.webContents.on('paint', (_e, _dirty, img) => {
    if (done || img.isEmpty()) return
    done = true
    fs.writeFileSync(outPath, img.resize({ width: 512, height: 512 }).toPNG())
    console.log('wrote', outPath, img.getSize())
    app.quit()
  })
  const svg = fs.readFileSync(svgPath, 'utf8')
  await win.loadURL('data:text/html,' + encodeURIComponent(`<body style="margin:0;background:transparent">${svg}</body>`))
  setTimeout(() => { console.log('timeout'); app.exit(1) }, 15000)
})
