import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('dataFile', {
  load: () => ipcRenderer.invoke('data:load'),
  save: (json: string) => ipcRenderer.invoke('data:save', json),
})
