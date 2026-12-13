// Pop-up for publishing the current build to the gallery.
import { useState } from 'react'
import { saveBuild } from '../lib/api.js'

export default function SaveDialog({ placements, onSaved, onClose }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await saveBuild(title, description, placements)
      onSaved()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="dialog" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>Publish to gallery</h2>
        <p className="hint">{placements.length} pieces</p>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} autoFocus />
        </label>
        <label>
          Description (optional)
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={3} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={busy || !title.trim()}>
          Publish
        </button>
      </form>
    </div>
  )
}
