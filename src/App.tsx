import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ghostStale, type Application } from './db.ts'
import { AppTable } from './AppTable.tsx'
import { AppForm } from './AppForm.tsx'
import { Sankey } from './Sankey.tsx'
import { exportBackup, importBackup } from './backup.ts'
import { FilterBar } from './FilterBar.tsx'
import { NO_FILTERS } from './filters.ts'
import './App.css'

// Module scope so StrictMode's double effect doesn't run it twice.
const ghosted = ghostStale()

const VIEWS = ['Table', 'Graph'] as const

function App() {
  const [view, setView] = useState<(typeof VIEWS)[number]>('Table')
  const [editing, setEditing] = useState<Application | 'new' | null>(null)
  const [toast, setToast] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)
  const fileInput = useRef<HTMLInputElement>(null)

  const onImport = (file: File) =>
    importBackup(file).then(
      ({ added, skipped }) => setToast(`Imported ${added}` + (skipped ? `, skipped ${skipped} already saved` : '')),
      (e: Error) => setToast(`Nothing imported: ${e.message}`),
    )

  useEffect(() => {
    ghosted.then((n) => n && setToast(`${n} application${n > 1 ? 's' : ''} older than 4 weeks marked Ghosted`))
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 5000)
    return () => clearTimeout(t)
  }, [toast])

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

      <FilterBar value={filters} onChange={setFilters} />

      <AnimatePresence mode="wait">
        <motion.section
          key={view}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15 }}
        >
          {view === 'Table' ? <AppTable filters={filters} onEdit={setEditing} /> : <Sankey filters={filters} />}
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
