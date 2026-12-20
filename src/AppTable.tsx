import { AnimatePresence, motion } from 'motion/react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, STATUSES, type Application, type Status } from './db.ts'
import { matches, type Filters } from './filters.ts'

const statusClass = (s: string) => 'status-' + s.toLowerCase().replace(' ', '-')

export function AppTable({ filters, onEdit }: { filters: Filters; onEdit: (a: Application) => void }) {
  const all = useLiveQuery(() => db.apps.orderBy('dateApplied').reverse().toArray())

  if (!all) return null
  if (!all.length) return <p className="empty">No applications yet. Add your first one!</p>
  const apps = all.filter((a) => matches(a, filters))
  if (!apps.length) return <p className="empty">No applications match these filters.</p>

  return (
    <table>
      <thead>
        <tr>
          <th>Company</th>
          <th>Title</th>
          <th>Type</th>
          <th>Location</th>
          <th>Status</th>
          <th>Applied</th>
          <th />
        </tr>
      </thead>
      <tbody>
        <AnimatePresence initial={false}>
          {apps.map((a) => (
            <motion.tr
              key={a.id}
              layout
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.2 }}
            >
              <td>
                {a.url ? (
                  <a href={a.url} target="_blank" rel="noreferrer" title={a.url}>
                    {a.company} ↗
                  </a>
                ) : (
                  a.company
                )}
              </td>
              <td>{a.title}</td>
              <td>
                <div className="chips">{a.jobTypes.map((t) => (
                  <span key={t} className="chip">{t}</span>
                ))}</div>
              </td>
              <td>
                <div className="chips">{a.locations.map((l) => (
                  <span key={l} className="chip">{l}</span>
                ))}</div>
              </td>
              <td>
                <select
                  className={`status ${statusClass(a.status)}`}
                  value={a.status}
                  aria-label={`Status for ${a.company}`}
                  onChange={(e) => db.apps.update(a.id, { status: e.target.value as Status })}
                >
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </td>
              <td>{a.dateApplied}</td>
              <td>
                <div className="row-actions">
                <button onClick={() => onEdit(a)}>Edit</button>
                <button
                  className="danger"
                  onClick={() => confirm(`Delete ${a.company} – ${a.title}?`) && db.apps.delete(a.id)}
                >
                  Delete
                </button>
                </div>
              </td>
            </motion.tr>
          ))}
        </AnimatePresence>
      </tbody>
    </table>
  )
}
