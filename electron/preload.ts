import { contextBridge, ipcRenderer } from 'electron'
import type { UpdateStatus } from '../src/desktop.ts'

contextBridge.exposeInMainWorld('dataFile', {
  load: () => ipcRenderer.invoke('data:load'),
  save: (json: string) => ipcRenderer.invoke('data:save', json),
})

contextBridge.exposeInMainWorld('desktop', {
  info: () => ipcRenderer.invoke('app:info'),
  showDataFile: () => ipcRenderer.invoke('app:showDataFile'),
  updates: {
    status: () => ipcRenderer.invoke('update:status'),
    check: (download: boolean) => ipcRenderer.invoke('update:check', download),
    download: () => ipcRenderer.invoke('update:download'),
    install: () => ipcRenderer.invoke('update:install'),
    onStatus: (cb: (s: UpdateStatus) => void) => {
      const listener = (_e: unknown, s: UpdateStatus) => cb(s)
      ipcRenderer.on('update:status', listener)
      return () => ipcRenderer.removeListener('update:status', listener)
    },
  },
})
