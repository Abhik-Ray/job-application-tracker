import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ghostStale, type Application } from './db.ts'
import { AppTable } from './AppTable.tsx'
import { AppForm } from './AppForm.tsx'
import { Sankey } from './Sankey.tsx'
import { exportBackup, importBackup } from './backup.ts'
import { autosave, loadDataFile } from './sync.ts'
import { Settings } from './Settings.tsx'
import { autoUpdateOn } from './desktop.ts'
import { FilterBar } from './FilterBar.tsx'
import { NO_FILTERS } from './filters.ts'
import './App.css'

// Module scope so StrictMode's double effect doesn't run it twice.
const started = loadDataFile().then(ghostStale)

const VIEWS = ['Table', 'Graph', 'Settings'] as const

function App() {
  const [view, setView] = useState<(typeof VIEWS)[number]>('Table')
  const [editing, setEditing] = useState<Application | 'new' | null>(null)
  const [toast, setToast] = useState('')
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)
  const fileInput = useRef<HTMLInputElement>(null)

  const onImport = (file: File) =>
    importBackup(file).then(
      ({ added, skipped }) => setToast(`Imported ${added}` + (skipped ? `, skipped ${skipped} already saved` : '')),
      (e: Error) => setToast(`Nothing imported: ${e.message}`),
    )

  useEffect(() => {
    started.then(
      (n) => {
        setReady(true)
        if (n) setToast(`${n} application${n > 1 ? 's' : ''} older than 4 weeks marked Ghosted`)
      },
      (e: Error) => setLoadError(e.message),
    )
  }, [])

  useEffect(() => {
    if (ready) return autosave((e) => setToast(`Couldn't save to the data file; will retry on the next change. ${e.message}`))
  }, [ready])

  useEffect(() => {
    const updates = window.desktop?.updates
    if (!ready || !updates) return
    if (autoUpdateOn()) updates.check(true)
    return updates.onStatus((s) => {
      if (s.state === 'ready') setToast(`Version ${s.version} is downloaded and will install when you close the app.`)
    })
  }, [ready])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 5000)
    return () => clearTimeout(t)
  }, [toast])

  if (loadError)
    return (
      <main role="alert">
        <h1>Couldn't open your applications</h1>
        <p>{loadError}</p>
        <p>Nothing has been changed.</p>
      </main>
    )
  if (!ready) return null

  return (
    <main>
      <header>
        <h1>
          <img src="./favicon.svg" alt="" width={28} height={28} />
          Job Tracker
        </h1>
        <nav>
          {VIEWS.map((v) => (
            <button key={v} className="tab" onClick={() => setView(v)} aria-current={view === v}>
              {v}
              {view === v && <motion.span className="underline" layoutId="underline" />}
            </button>
          ))}
        </nav>
        <button onClick={() => exportBackup().catch((e: Error) => setToast(`Export failed: ${e.message}`))}>Export</button>
        <button onClick={() => fileInput.current?.click()}>Import</button>
        <input
          ref={fileInput}
          type="file"
          accept=".json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) onImport(file)
            e.target.value = '' // so the same file can be picked again
          }}
        />
        <motion.button className="primary" onClick={() => setEditing('new')} whileTap={{ scale: 0.95 }}>
          + Add application
        </motion.button>
      </header>

      {view !== 'Settings' && <FilterBar value={filters} onChange={setFilters} />}

      <AnimatePresence mode="wait">
        <motion.section
          key={view}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15 }}
        >
          {view === 'Table' ? <AppTable filters={filters} onEdit={setEditing} /> : view === 'Graph' ? <Sankey filters={filters} /> : <Settings />}
        </motion.section>
      </AnimatePresence>

      <AnimatePresence>
        {editing && <AppForm initial={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

export default App
