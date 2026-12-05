import { Check, Heart, ListPlus, Minus, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { libraryApi } from '../api'
import { useAuth } from './AuthProvider'

const statusOptions = [
  ['planned', 'Plan to watch'],
  ['watching', 'Watching'],
  ['completed', 'Completed'],
  ['paused', 'Paused'],
  ['dropped', 'Dropped']
]

export default function LibraryControls({ anime, onRequireAuth }) {
  const { user } = useAuth()
  const [entry, setEntry] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) { setEntry(null); return }
    libraryApi.list().then(items => setEntry(items.find(x => String(x.external_id) === String(anime.id)) || null)).catch(() => {})
  }, [user, anime.id])

  const payloadBase = useMemo(() => ({
    external_id: String(anime.id),
    title: anime.title,
    poster_url: anime.poster || '',
    cover_url: anime.cover || '',
    synopsis: anime.synopsis || '',
    episode_count: anime.episode_count || null,
  }), [anime])

  const save = async (patch) => {
    if (!user) { onRequireAuth?.(); return }
    setBusy(true); setError('')
    try {
      const updated = await libraryApi.upsert({ ...payloadBase, ...(entry || {}), ...patch })
      setEntry(updated)
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  const adjust = (delta) => {
    const next = Math.max(0, (entry?.progress || 0) + delta)
    const capped = anime.episode_count ? Math.min(next, anime.episode_count) : next
    save({ status: 'watching', progress: capped })
  }

  if (!entry) {
    return <div className="library-controls"><button className="button button-primary" onClick={() => save({ status: 'planned', progress: 0 })} disabled={busy}><ListPlus size={18} /> Add to list</button>{error && <span className="form-error">{error}</span>}</div>
  }

  return (
    <div className="library-controls stacked">
      <div className="control-row">
        <select value={entry.status} onChange={(e) => save({ status: e.target.value })} disabled={busy}>
          {statusOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>
        <button className={`icon-toggle ${entry.favorite ? 'active' : ''}`} onClick={() => save({ favorite: !entry.favorite })} title="Favorite"><Heart size={18} fill={entry.favorite ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="episode-stepper">
        <button onClick={() => adjust(-1)} disabled={busy || entry.progress <= 0}><Minus size={16} /></button>
        <div><strong>Episode {entry.progress}</strong><span>{anime.episode_count ? `of ${anime.episode_count}` : 'tracked'}</span></div>
        <button onClick={() => adjust(1)} disabled={busy || (anime.episode_count && entry.progress >= anime.episode_count)}><Plus size={16} /></button>
      </div>
      {anime.episode_count && entry.progress === anime.episode_count && <span className="completion-note"><Check size={15} /> All episodes tracked</span>}
      {error && <span className="form-error">{error}</span>}
    </div>
  )
}
