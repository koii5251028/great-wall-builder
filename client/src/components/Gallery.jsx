// The public gallery: everyone's published builds, newest first.
import { useEffect, useState } from 'react'
import { listBuilds, getBuild, deleteBuild } from '../lib/api.js'

export default function Gallery({ session, onOpen, onClose }) {
  const [builds, setBuilds] = useState(null)
  const [error, setError] = useState('')

  const refresh = () =>
    listBuilds()
      .then(setBuilds)
      .catch((e) => setError(e.message))
  useEffect(() => {
    refresh()
  }, [])

  const open = async (id) => {
    try {
      onOpen(await getBuild(id))
    } catch (e) {
      setError(e.message)
    }
  }
  const remove = async (id) => {
    if (!window.confirm('Delete this build from the gallery?')) return
    try {
      await deleteBuild(id)
      refresh()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="dialog gallery" onClick={(e) => e.stopPropagation()}>
        <h2>Gallery</h2>
        {error && <p className="error">{error}</p>}
        {!builds && !error && <p className="hint">Loading…</p>}
        {builds?.length === 0 && <p className="hint">No builds yet — be the first to publish one.</p>}
        <ul>
          {builds?.map((b) => (
            <li key={b.id}>
              <button className="build" onClick={() => open(b.id)}>
                <strong>{b.title}</strong>
                <span>
                  by {b.author} · {b.pieceCount} pieces · {new Date(b.createdAt).toLocaleDateString()}
                </span>
                {b.description && <em>{b.description}</em>}
              </button>
              {session?.username === b.author && (
                <button className="link danger" onClick={() => remove(b.id)}>
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
