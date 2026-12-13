// App = the state of the whole builder + the panels around the 3D view.
import { useEffect, useMemo, useState } from 'react'
import Scene from './components/Scene.jsx'
import PartCard from './components/PartCard.jsx'
import AuthDialog from './components/AuthDialog.jsx'
import SaveDialog from './components/SaveDialog.jsx'
import Gallery from './components/Gallery.jsx'
import StoryPage from './components/StoryPage.jsx'
import InstructionPanel from './components/InstructionPanel.jsx'
import { buildSteps } from './lib/steps.js'
import { getSession, logout, wakeServer } from './lib/api.js'
import { PARTS, PART_BY_ID, COLORS } from './data/parts.js'
import { newId } from './lib/placement.js'
import { buildDemoTower } from './data/demoTower.js'
import './App.css'

const STORAGE_KEY = 'gwb-current-build'

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []
  } catch {
    return []
  }
}

export default function App() {
  // The build itself: an ordered list of placements.
  const [placements, setPlacements] = useState(loadSaved)
  const [history, setHistory] = useState([]) // previous versions, for undo
  const [selectedPart, setSelectedPart] = useState('wall-long')
  const [rot, setRot] = useState(0)
  const [color, setColor] = useState('grey')
  const [mode, setMode] = useState('build') // 'build' | 'erase'
  const [stepIndex, setStepIndex] = useState(null) // null = not showing instructions
  const [view, setView] = useState('story') // 'story' | 'build'
  const [session, setSession] = useState(getSession) // { token, username } or null
  const [dialog, setDialog] = useState(null) // 'auth' | 'save' | 'gallery' | null
  const [openedTitle, setOpenedTitle] = useState('') // title of a build loaded from the gallery

  // wake the free back end as soon as the site opens
  useEffect(() => wakeServer(), [])

  // true while a request to the back end has been waiting more than 3 seconds
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const onSlow = (e) => setSlow(e.detail)
    window.addEventListener('api-slow', onSlow)
    return () => window.removeEventListener('api-slow', onSlow)
  }, [])

  // keep a local copy so a refresh doesn't lose the build
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(placements))
    } catch {
      /* storage unavailable — fine, the build just isn't kept */
    }
  }, [placements])

  const update = (next) => {
    setHistory((h) => [...h.slice(-99), placements])
    setPlacements(next)
  }
  const place = (plan) =>
    update([...placements, { id: newId(), part: selectedPart, x: plan.x, z: plan.z, y: plan.y, rot, color }])
  const erase = (id) => update(placements.filter((p) => p.id !== id))
  const undo = () => {
    if (!history.length) return
    setPlacements(history[history.length - 1])
    setHistory(history.slice(0, -1))
  }

  // keyboard shortcuts: R rotate, E erase, B build, Ctrl+Z undo
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'r' || e.key === 'R') setRot((r) => (r + 1) % 4)
      if (e.key === 'e' || e.key === 'E') setMode('erase')
      if (e.key === 'b' || e.key === 'B') setMode('build')
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ version: 1, placements }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'great-wall-build.json'
    a.click()
  }
  const importJson = (file) => {
    file.text().then((t) => {
      const data = JSON.parse(t)
      update((data.placements ?? []).filter((p) => PART_BY_ID[p.part]))
    })
  }

  const categories = [...new Set(PARTS.map((p) => p.category))]
  const steps = useMemo(() => buildSteps(placements), [placements])
  const step = stepIndex != null ? steps[stepIndex] : null
  const startBuilding = () => {
    setView('build')
    window.scrollTo(0, 0)
  }
  // From the story page: open the enemy tower as a step-by-step booklet.
  const startTour = () => {
    update(buildDemoTower())
    setStepIndex(0)
    startBuilding()
  }
  // From the story page: jump into the builder holding one part.
  const pickPart = (id) => {
    setSelectedPart(id)
    setMode('build')
    startBuilding()
  }

  return (
    <div className={view === 'build' ? 'app building' : 'app'}>
      <header className="masthead">
        <button className="brand" onClick={() => setView('story')} aria-label="Back to the story page">
          <span className="seal" lang="zh">砌</span>
          <span className="brand-name">Great Wall Builder</span>
        </button>
        <nav>
          <button className={view === 'story' ? 'nav current' : 'nav'} onClick={() => setView('story')}>
            Story
          </button>
          <button className={view === 'build' ? 'nav current' : 'nav'} onClick={startBuilding}>
            Builder
          </button>
          <button className="nav" onClick={() => setDialog('gallery')}>
            Gallery
          </button>
        </nav>
        <div className="account">
          {session ? (
            <>
              <span className="who">{session.username}</span>
              <button
                className="ghost"
                onClick={() => {
                  logout()
                  setSession(null)
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <button className="ghost" onClick={() => setDialog('auth')}>
              Log in
            </button>
          )}
        </div>
      </header>

      {view === 'story' ? (
        <StoryPage onStart={startBuilding} onTour={startTour} onPickPart={pickPart} />
      ) : (
      <div className="workbench">
      <aside className="palette">
        {categories.map((cat) => (
          <section key={cat}>
            <h3>{cat}</h3>
            {PARTS.filter((p) => p.category === cat).map((p) => (
              <button
                key={p.id}
                className={p.id === selectedPart ? 'part active' : 'part'}
                onClick={() => {
                  setSelectedPart(p.id)
                  setMode('build')
                }}
              >
                <img src={`/parts/${p.id}.png`} alt="" />
                <span className="pn">
                  <span className="en">{p.name}</span>
                  <span className="zh" lang="zh">{p.nameZh}</span>
                </span>
                <span className="size">
                  {p.size.w}×{p.size.d}×{p.size.h}
                </span>
              </button>
            ))}
          </section>
        ))}
        <h3>Brick colour</h3>
        <div className="colors">
          {COLORS.map((c) => (
            <button
              key={c.id}
              title={c.name}
              className={c.id === color ? 'swatch active' : 'swatch'}
              style={{ background: c.hex }}
              onClick={() => setColor(c.id)}
            />
          ))}
        </div>
      </aside>

      <main className="viewport">
        <Scene
          placements={placements}
          visibleCount={step ? step.end : null}
          fadeBefore={step ? step.start : null}
          mode={mode}
          selectedPart={selectedPart}
          rot={rot}
          color={color}
          onPlace={place}
          onErase={erase}
        />
        <div className="toolbar">
          <button className={mode === 'build' ? 'active' : ''} onClick={() => setMode('build')}>
            Build (B)
          </button>
          <button className={mode === 'erase' ? 'active' : ''} onClick={() => setMode('erase')}>
            Erase (E)
          </button>
          <button onClick={() => setRot((r) => (r + 1) % 4)}>Rotate (R) {rot * 90}°</button>
          <button onClick={undo} disabled={!history.length}>
            Undo
          </button>
          <button onClick={() => update([])} disabled={!placements.length}>
            Clear
          </button>
          <button onClick={() => update(buildDemoTower())}>Load demo tower</button>
          <button
            className={step ? 'active' : ''}
            onClick={() => setStepIndex(step ? null : 0)}
            disabled={!placements.length}
          >
            Instructions
          </button>
          <button
            onClick={() => setDialog(session ? 'save' : 'auth')}
            disabled={!placements.length}
            title={session ? '' : 'Log in to publish'}
          >
            Publish
          </button>
          <button onClick={exportJson}>Export</button>
          <label className="file">
            Import
            <input type="file" accept="application/json" onChange={(e) => e.target.files[0] && importJson(e.target.files[0])} />
          </label>
        </div>

        {!placements.length && (
          <div className="empty-hint">
            <p>Click on the baseplate to lay your first brick, or start from the enemy tower.</p>
            <button className="primary" onClick={() => { update(buildDemoTower()); setStepIndex(0) }}>
              Build the tower step by step
            </button>
          </div>
        )}
        {step ? (
          <InstructionPanel
            placements={placements}
            steps={steps}
            stepIndex={stepIndex}
            setStepIndex={setStepIndex}
            onExit={() => setStepIndex(null)}
          />
        ) : (
          <div className="statusbar">
            <button className="primary" onClick={() => setStepIndex(0)} disabled={!placements.length}>
              Instructions
            </button>
            <span>
              {openedTitle && <strong>{openedTitle}. </strong>}
              {placements.length} pieces in {steps.length} steps
            </span>
          </div>
        )}
      </main>

      <PartCard part={PART_BY_ID[selectedPart]} />
      </div>
      )}

      {dialog === 'auth' && (
        <AuthDialog
          onDone={(s) => {
            setSession(s)
            setDialog(null)
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'save' && (
        <SaveDialog placements={placements} onSaved={() => setDialog('gallery')} onClose={() => setDialog(null)} />
      )}
      {dialog === 'gallery' && (
        <Gallery
          session={session}
          onOpen={(build) => {
            update(build.placements.map((p) => ({ ...p, id: newId() })))
            setOpenedTitle(`${build.title} by ${build.author}`)
            setStepIndex(null)
            setView('build')
            setDialog(null)
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {slow && (
        <p className="toast" role="status">
          Starting the server. On the free plan this can take up to a minute.
        </p>
      )}
    </div>
  )
}
