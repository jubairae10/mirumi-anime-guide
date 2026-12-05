import { BarChart3, CheckCircle2, Clock3, Heart, ListVideo, Minus, PauseCircle, Plus, Sparkles, Trash2, XCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { libraryApi } from '../api'

const tabs = [
  ['all', 'All'], ['watching', 'Watching'], ['planned', 'Planned'], ['completed', 'Completed'], ['paused', 'Paused'], ['dropped', 'Dropped']
]
const statusIcons = { watching: Clock3, planned: ListVideo, completed: CheckCircle2, paused: PauseCircle, dropped: XCircle }

export default function LibraryPage() {
  const [entries, setEntries] = useState([])
  const [stats, setStats] = useState(null)
  const [tab, setTab] = useState('all')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const [list, overview] = await Promise.all([libraryApi.list(), libraryApi.stats()])
      setEntries(list); setStats(overview)
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const visible = useMemo(() => tab === 'all' ? entries : entries.filter(x => x.status === tab), [entries, tab])
  const watching = entries.filter(x => x.status === 'watching').slice(0, 4)
  const patch = async (entry, data) => { const updated = await libraryApi.update(entry.id, data); setEntries(prev => prev.map(x => x.id === entry.id ? updated : x)); libraryApi.stats().then(setStats) }
  const remove = async (entry) => { if (!confirm(`Remove ${entry.title} from your list?`)) return; await libraryApi.remove(entry.id); setEntries(prev => prev.filter(x => x.id !== entry.id)); libraryApi.stats().then(setStats) }

  return (
    <div className="page page-dark library-page">
      <section className="library-command-hero">
        <div className="library-hero-grid"/>
        <div className="container library-command-inner">
          <div className="library-command-copy"><span className="eyebrow">PERSONAL WATCH SYSTEM</span><h1>Your anime memory,<br/><em>organized beautifully.</em></h1><p>Every title you planned, started, paused and finished—plus the exact episode that matters next.</p></div>
          <div className="library-scoreboard">
            <div><span>TRACKED</span><strong>{stats?.total_titles ?? '—'}</strong><small>titles</small></div>
            <div><span>WATCHED</span><strong>{stats?.episodes_watched ?? '—'}</strong><small>episodes</small></div>
            <div><span>COMPLETED</span><strong>{stats?.statuses?.completed ?? '—'}</strong><small>series</small></div>
            <div><span>TASTE SCORE</span><strong>{stats?.average_score ?? '—'}</strong><small>average / 10</small></div>
          </div>
        </div>
      </section>

      {watching.length > 0 && <section className="container library-now-section">
        <div className="section-heading"><div className="section-heading-copy"><span className="eyebrow">ACTIVE QUEUE</span><h2>Continue from exactly where you stopped</h2><p>The fastest route back into your current stories.</p></div></div>
        <div className="library-now-grid">
          {watching.map(entry => {
            const pct = entry.episode_count ? Math.min(100,(entry.progress/entry.episode_count)*100) : 18
            return <Link to={`/anime/${entry.external_id}`} key={entry.id} className="library-now-card">
              <div className="library-now-art">{(entry.cover_url || entry.poster_url) && <img src={entry.cover_url || entry.poster_url} alt=""/>}</div><div className="library-now-overlay"/>
              <div className="library-now-copy"><span>WATCHING</span><strong>{entry.title}</strong><p>Episode {entry.progress}{entry.episode_count ? ` of ${entry.episode_count}` : ''}</p><div className="progress-line"><i style={{width:`${pct}%`}}/></div></div>
            </Link>
          })}
        </div>
      </section>}

      <section className="container library-content premium-library-content">
        <div className="library-content-head"><div><span className="eyebrow">COMPLETE LIBRARY</span><h2>Everything you’re tracking</h2></div><div className="library-insight"><BarChart3 size={17}/><span>{stats?.favorites ?? 0} favorites · {stats?.statuses?.planned ?? 0} planned</span></div></div>
        <div className="library-tabs premium-tabs">{tabs.map(([key,label]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}{key !== 'all' && stats?.statuses?.[key] != null ? <small>{stats.statuses[key]}</small> : null}</button>)}</div>
        {loading ? <div className="page-loader inline"><span/><span/><span/></div> : visible.length ? <div className="library-list premium-library-list">{visible.map(entry => {
          const Icon = statusIcons[entry.status] || ListVideo
          const percent = entry.episode_count ? Math.min(100, (entry.progress / entry.episode_count) * 100) : 0
          return <article className="library-item premium-library-item" key={entry.id}>
            <Link to={`/anime/${entry.external_id}`} className="library-thumb premium-library-thumb">{entry.poster_url ? <img src={entry.poster_url} alt=""/> : <div className="poster-fallback">M</div>}<span className="library-thumb-glow"/></Link>
            <div className="library-main">
              <div className="library-title-row"><div><span className={`status-text ${entry.status}`}><Icon size={14}/>{entry.status}</span><Link to={`/anime/${entry.external_id}`}><h3>{entry.title}</h3></Link></div><button className={`heart-btn ${entry.favorite ? 'active' : ''}`} onClick={() => patch(entry,{favorite:!entry.favorite})}><Heart size={18} fill={entry.favorite ? 'currentColor':'none'}/></button></div>
              <div className="library-progress-meta"><span>EPISODE PROGRESS</span><strong>{Math.round(percent)}%</strong></div>
              <div className="progress-line large"><i style={{width:`${percent}%`}}/></div>
              <div className="library-progress-row"><span>Episode <strong>{entry.progress}</strong>{entry.episode_count ? ` / ${entry.episode_count}` : ''}</span><div className="mini-stepper"><button onClick={() => patch(entry,{progress:Math.max(0,entry.progress-1),status:'watching'})}><Minus size={14}/></button><button onClick={() => patch(entry,{progress:entry.episode_count ? Math.min(entry.episode_count,entry.progress+1):entry.progress+1,status:'watching'})}><Plus size={14}/></button></div></div>
              <div className="library-bottom-row"><select value={entry.status} onChange={e => patch(entry,{status:e.target.value})}>{tabs.slice(1).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><label>Score <select value={entry.score ?? ''} onChange={e => patch(entry,{score:e.target.value ? Number(e.target.value):null})}><option value="">—</option>{Array.from({length:11}).map((_,i)=><option key={i} value={i}>{i}/10</option>)}</select></label><button className="delete-btn" onClick={() => remove(entry)}><Trash2 size={16}/> Remove</button></div>
            </div>
          </article>
        })}</div> : <div className="empty-state premium-empty"><span className="ai-orb large"><Sparkles size={26}/></span><h2>Nothing here yet</h2><p>Add a title from Explore, then MIRUMI can start becoming your watch memory.</p><Link className="button button-primary" to="/explore">Explore anime</Link></div>}
      </section>
    </div>
  )
}
