import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { motion } from 'motion/react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, JOB_TYPES, STATUSES, type Application, type Status } from './db.ts'

const today = () => new Date().toLocaleDateString('en-CA') // local yyyy-mm-dd

export function AppForm({ initial, onClose }: { initial?: Application; onClose: () => void }) {
  const [company, setCompany] = useState(initial?.company ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [url, setUrl] = useState(initial?.url ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [jobTypes, setJobTypes] = useState(initial?.jobTypes ?? [])
  const [locations, setLocations] = useState(initial?.locations ?? [])
  const [locInput, setLocInput] = useState('')
  const [status, setStatus] = useState<Status>(initial?.status ?? 'Applied')
  const [dateApplied, setDateApplied] = useState(initial?.dateApplied ?? today())
  const knownLocations = useLiveQuery(() => db.apps.orderBy('locations').uniqueKeys()) ?? []

  const toggleType = (t: string) =>
    setJobTypes((ts) => (ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t]))

  const addLocation = () => {
    const loc = locInput.trim()
    if (loc && !locations.includes(loc)) setLocations([...locations, loc])
    setLocInput('')
  }

  const onLocKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addLocation()
    } else if (e.key === 'Backspace' && !locInput) setLocations(locations.slice(0, -1))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const pending = locInput.trim()
    const data = {
      company: company.trim(),
      title: title.trim(),
      jobTypes,
      locations: pending && !locations.includes(pending) ? [...locations, pending] : locations,
      status,
      dateApplied,
      url: url.trim() || undefined,
      notes: notes.trim() || undefined,
    }
    if (initial) await db.apps.update(initial.id, data)
    else await db.apps.add(data)
    onClose()
  }

  return (
    <motion.div className="backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form
        className="modal"
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        <h2>{initial ? 'Edit application' : 'New application'}</h2>

        <label>
          Company
          <input required autoFocus value={company} onChange={(e) => setCompany(e.target.value)} />
        </label>
        <label>
          Title
          <input required value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>
          Job posting URL (optional)
          <input type="url" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} />
        </label>

        <fieldset>
          <legend>Job type</legend>
          <div className="chips">
            {JOB_TYPES.map((t) => (
              <motion.button
                type="button"
                key={t}
                className={`chip toggle ${jobTypes.includes(t) ? 'on' : ''}`}
                aria-pressed={jobTypes.includes(t)}
                onClick={() => toggleType(t)}
                whileTap={{ scale: 0.9 }}
              >
                {t}
              </motion.button>
            ))}
          </div>
        </fieldset>

        <label>
          Location
          <div className="chips chip-input">
            {locations.map((l) => (
              <span key={l} className="chip">
                {l}
                <button type="button" aria-label={`Remove ${l}`} onClick={() => setLocations(locations.filter((x) => x !== l))}>
                  ×
                </button>
              </span>
            ))}
            <input
              list="known-locations"
              value={locInput}
              placeholder={locations.length ? '' : 'Type and press Enter'}
              onChange={(e) => setLocInput(e.target.value)}
              onKeyDown={onLocKey}
              onBlur={addLocation}
            />
          </div>
          <datalist id="known-locations">
            {knownLocations.map((l) => (
              <option key={String(l)} value={String(l)} />
            ))}
          </datalist>
        </label>

        <div className="row">
          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Date applied
            <input type="date" required value={dateApplied} onChange={(e) => setDateApplied(e.target.value)} />
          </label>
        </div>

        <label>
          Notes (optional)
          <textarea rows={4} value={notes} placeholder="Contacts, interview prep, follow-ups…" onChange={(e) => setNotes(e.target.value)} />
        </label>

        <div className="actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <motion.button type="submit" className="primary" disabled={!jobTypes.length} whileTap={{ scale: 0.95 }}>
            Save
          </motion.button>
        </div>
      </motion.form>
    </motion.div>
  )
}
