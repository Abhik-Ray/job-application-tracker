import { motion } from 'motion/react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, JOB_TYPES, STATUSES } from './db.ts'
import { NO_FILTERS, type Filters } from './filters.ts'

type Group = 'statuses' | 'types' | 'locations'

export function FilterBar({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const locations = (useLiveQuery(() => db.apps.orderBy('locations').uniqueKeys()) ?? []).map(String)
  const active = value.q || value.statuses.length || value.types.length || value.locations.length

  const toggle = (group: Group, v: string) =>
    onChange({ ...value, [group]: value[group].includes(v) ? value[group].filter((x) => x !== v) : [...value[group], v] })

  const chips = (label: string, group: Group, options: readonly string[]) =>
    options.length > 0 && (
      <div className="filter-group" role="group" aria-label={label}>
        <span>{label}</span>
        {options.map((o) => (
          <motion.button
            key={o}
            type="button"
            className={`chip toggle ${value[group].includes(o) ? 'on' : ''}`}
            aria-pressed={value[group].includes(o)}
            onClick={() => toggle(group, o)}
            whileTap={{ scale: 0.9 }}
          >
            {o}
          </motion.button>
        ))}
      </div>
    )

  return (
    <div className="filter-bar">
      <input
        type="search"
        placeholder="Search company, title or notes…"
        aria-label="Search company, title or notes"
        value={value.q}
        onChange={(e) => onChange({ ...value, q: e.target.value })}
      />
      {chips('Status', 'statuses', STATUSES)}
      {chips('Type', 'types', JOB_TYPES)}
      {chips('Location', 'locations', locations)}
      {active ? (
        <motion.button type="button" className="clear" onClick={() => onChange(NO_FILTERS)} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          Clear filters
        </motion.button>
      ) : null}
    </div>
  )
}
