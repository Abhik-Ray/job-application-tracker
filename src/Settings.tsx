import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import changelog from '../CHANGELOG.md?raw'
import { AUTO_UPDATE, autoUpdateOn, notesText, type AppInfo, type UpdateStatus } from './desktop.ts'

const REPO = 'https://github.com/Abhik-Ray/job-application-tracker'

function statusText(s: UpdateStatus) {
  switch (s.state) {
    case 'checking': return 'Checking for updates…'
    case 'latest': return "You're on the latest version."
    case 'available': return `Version ${s.version} is available.`
    case 'downloading': return `Downloading version ${s.version ?? ''}… ${s.percent ?? 0}%`
    case 'ready': return `Version ${s.version} is ready. It installs when you close the app, or restart now.`
    case 'error': return `Couldn't update: ${s.message}`
    default: return ''
  }
}

/** Renders CHANGELOG.md's "## heading" and "- item" lines as text. */
function Changelog() {
  const sections = changelog.split(/^## /m).filter(Boolean)
  return sections.map((sec) => {
    const [heading, ...lines] = sec.trim().split('\n')
    return (
      <div key={heading} className="changelog">
        <h3>Version {heading}</h3>
        <ul>
          {lines.filter((l) => l.startsWith('- ')).map((l) => (
            <li key={l}>{l.slice(2).replaceAll('`', '')}</li>
          ))}
        </ul>
      </div>
    )
  })
}

export function Settings() {
  const desktop = window.desktop
  const [info, setInfo] = useState<AppInfo>()
  const [status, setStatus] = useState<UpdateStatus>({ state: 'idle' })
  const [auto, setAuto] = useState(autoUpdateOn)

  useEffect(() => {
    if (!desktop) return
    desktop.info().then(setInfo)
    desktop.updates.status().then(setStatus)
    return desktop.updates.onStatus(setStatus)
  }, [desktop])

  const toggleAuto = (on: boolean) => {
    setAuto(on)
    localStorage.setItem(AUTO_UPDATE, on ? 'on' : 'off')
  }

  const busy = status.state === 'checking' || status.state === 'downloading'
  const upcoming = status.version && ['available', 'downloading', 'ready'].includes(status.state) ? notesText(status.notes ?? '') : ''

  return (
    <div className="settings">
      <section className="card">
        <h2>Updates</h2>
        {desktop ? (
          <>
            <div className="update-row">
              <motion.button className="primary" disabled={busy || status.state === 'ready'} onClick={() => desktop.updates.check(auto)} whileTap={{ scale: 0.95 }}>
                Check for updates
              </motion.button>
              {status.state === 'available' && <button onClick={() => desktop.updates.download()}>Download and install</button>}
              {status.state === 'ready' && <button className="primary" onClick={() => desktop.updates.install()}>Restart and install</button>}
              <span role="status">{statusText(status)}</span>
            </div>
            {status.state === 'downloading' && (
              <div className="progress" aria-hidden>
                <motion.div animate={{ width: `${status.percent ?? 0}%` }} />
              </div>
            )}
            <label className="switch">
              <input type="checkbox" checked={auto} onChange={(e) => toggleAuto(e.target.checked)} />
              Download updates automatically when the app starts, and install them when it closes
            </label>
          </>
        ) : (
          <p className="muted">Updates are available in the desktop app.</p>
        )}
      </section>

      <section className="card">
        <h2>What's new</h2>
        {upcoming && (
          <div className="changelog upcoming">
            <h3>Coming in version {status.version}</h3>
            <p>{upcoming}</p>
          </div>
        )}
        <Changelog />
      </section>

      <section className="card about">
        <h2>About</h2>
        <div className="about-head">
          <img src="./favicon.svg" alt="" width={48} height={48} />
          <div>
            <strong>Job Tracker</strong>
            <div className="muted">Version {info?.version ?? '–'}</div>
          </div>
        </div>
        <p>Track your job applications, see how they're going, and keep everything in a file you own.</p>
        {info && (
          <dl>
            <dt>Data file</dt>
            <dd>
              <code>{info.dataFile}</code> <button onClick={() => desktop?.showDataFile()}>Show in folder</button>
            </dd>
            <dt>Electron</dt>
            <dd>{info.electron}</dd>
            <dt>Chromium</dt>
            <dd>{info.chrome}</dd>
          </dl>
        )}
        <p>
          <a href={REPO} target="_blank" rel="noreferrer">Source code on GitHub ↗</a> · Icon from <a href="https://lucide.dev" target="_blank" rel="noreferrer">Lucide ↗</a>
        </p>
      </section>
    </div>
  )
}
