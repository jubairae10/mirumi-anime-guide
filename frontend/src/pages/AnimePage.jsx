import { ArrowLeft, ArrowRight, Bot, CalendarDays, Clock3, ExternalLink, Eye, Heart, Layers3, ShieldCheck, Sparkles, Star, Tv2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { animeApi, libraryApi } from '../api'
import AIChatPanel from '../components/AIChatPanel'
import AnimeCard from '../components/AnimeCard'
import LibraryControls from '../components/LibraryControls'
import { PageLoader } from '../components/Skeletons'
import { useAuth } from '../components/AuthProvider'

function rating10(value) {
  const n = Number(value)
  return Number.isFinite(n) ? (n / 10).toFixed(1) : '—'
}

function shortNumber(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  if (n >= 1000000) return `${(n/1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n/1000).toFixed(1)}K`
  return String(n)
}

export default function AnimePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [anime, setAnime] = useState(null)
  const [entry, setEntry] = useState(null)
  const [related, setRelated] = useState([])
  const [chatOpen, setChatOpen] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setAnime(null); setRelated([]); setError('')
    animeApi.detail(id).then(setAnime).catch(err => setError(err.message))
  }, [id])

  useEffect(() => {
    const category = anime?.categories?.[0]?.slug
    if (!category) return
    animeApi.search({ category, sort: '-averageRating', limit: 12 })
      .then(data => setRelated((data.results || []).filter(item => String(item.id) !== String(id)).slice(0, 6)))
      .catch(() => setRelated([]))
  }, [anime, id])

  useEffect(() => {
    if (!user) { setEntry(null); return }
    libraryApi.list().then(items => setEntry(items.find(x => String(x.external_id) === String(id)) || null)).catch(() => {})
  }, [user, id, chatOpen])

  if (!anime && !error) return <PageLoader />
  if (error) return <div className="page page-dark"><div className="container empty-state"><h2>Couldn’t open this anime</h2><p>{error}</p><Link className="button button-primary" to="/explore">Back to explore</Link></div></div>

  const bg = anime.cover || anime.poster
  const score = rating10(anime.rating)
  const trailer = anime.youtube_video_id ? `https://www.youtube.com/watch?v=${anime.youtube_video_id}` : ''

  return (
    <div className="anime-detail page-dark">
      <section className="detail-hero-premium" style={bg ? {'--detail-bg': `url("${bg}")`} : {}}>
        <div className="detail-backdrop"/><div className="detail-vignette"/><div className="detail-grid-overlay"/>
        <div className="container detail-premium-inner">
          <button className="back-link premium-back" onClick={() => navigate(-1)}><ArrowLeft size={17}/> Back</button>
          <div className="detail-premium-layout">
            <div className="detail-poster-column">
              <div className="detail-poster premium-poster">{anime.poster ? <img src={anime.poster} alt={`${anime.title} poster`} /> : <div className="poster-fallback">M</div>}<span className="poster-edge"/></div>
              <div className="poster-microcopy"><ShieldCheck size={14}/><span>Metadata & artwork via provider</span></div>
            </div>

            <div className="detail-copy premium-copy">
              <div className="detail-tags">{anime.subtype && <span>{anime.subtype.toUpperCase()}</span>}{anime.status && <span>{anime.status.replaceAll('_',' ')}</span>}{anime.age_rating && <span>{anime.age_rating}</span>}</div>
              <h1>{anime.title}</h1>
              {anime.titles?.ja_jp && <p className="jp-title">{anime.titles.ja_jp}</p>}
              <div className="detail-score-line">
                <div className="hero-score"><Star size={18} fill="currentColor"/><strong>{score}</strong><span>/ 10</span></div>
                {anime.popularity_rank && <div><FlameIcon/><span>Popularity <strong>#{anime.popularity_rank}</strong></span></div>}
                {entry && <div><Eye size={16}/><span>Your progress <strong>EP {entry.progress}</strong></span></div>}
              </div>
              <div className="detail-stats premium-detail-stats">
                {anime.start_date && <span><CalendarDays size={16}/> {anime.start_date.slice(0,4)}</span>}
                {anime.episode_count && <span><Tv2 size={16}/> {anime.episode_count} episodes</span>}
                {anime.episode_length && <span><Clock3 size={16}/> {anime.episode_length} min</span>}
                {anime.categories?.length > 0 && <span><Layers3 size={16}/> {anime.categories.length} genres</span>}
              </div>
              <p className="detail-synopsis premium-synopsis">{anime.synopsis || 'No synopsis is available for this title.'}</p>
              <div className="genre-row premium-genres">{anime.categories?.slice(0,8).map(c => <Link key={c.id} to={`/explore?category=${encodeURIComponent(c.slug)}`}>{c.title}</Link>)}</div>
              <div className="detail-primary-actions">
                <button className="button button-ai button-xl" onClick={() => user ? setChatOpen(true) : navigate('/login')}><Bot size={19}/> Ask MIRUMI Guide <Sparkles size={15}/></button>
                {trailer && <a className="button button-glass button-xl" href={trailer} target="_blank" rel="noreferrer">Trailer <ExternalLink size={16}/></a>}
              </div>
            </div>

            <aside className="detail-control-deck">
              <div className="control-deck-head"><span>YOUR TRACKING STATE</span><small>{user ? 'synced to account' : 'sign in to sync'}</small></div>
              <LibraryControls anime={anime} onRequireAuth={() => navigate('/login')} />
              <div className="control-deck-ai"><span className="ai-mini-orb"><Bot size={18}/></span><div><strong>Spoiler-aware by design</strong><p>{entry?.progress ? `Guide can stay inside episode ${entry.progress}.` : 'Choose a spoiler boundary before every conversation.'}</p></div></div>
            </aside>
          </div>
        </div>
      </section>

      <section className="container detail-dashboard">
        <div className="detail-stat-card"><span><Star size={16}/> RATING RANK</span><strong>{anime.rating_rank ? `#${anime.rating_rank}` : '—'}</strong><small>provider ranking</small></div>
        <div className="detail-stat-card"><span><Users size={16}/> COMMUNITY</span><strong>{shortNumber(anime.user_count)}</strong><small>tracked by users</small></div>
        <div className="detail-stat-card"><span><Heart size={16}/> FAVORITES</span><strong>{shortNumber(anime.favorites_count)}</strong><small>community favorites</small></div>
        <div className="detail-stat-card accent-stat"><span><Bot size={16}/> STORY MODE</span><strong>{entry?.progress ? `EP ${entry.progress}` : 'SAFE'}</strong><small>{entry?.progress ? 'AI boundary available' : 'no-spoiler ready'}</small></div>
      </section>

      <section className="container detail-editorial">
        <div className="detail-editorial-main">
          <span className="eyebrow">STORY CONTEXT</span><h2>Know enough to choose it.<br/>Not enough to ruin it.</h2><p>{anime.synopsis || 'Synopsis unavailable.'}</p>
        </div>
        <div className="detail-editorial-note"><span>ABOUT MIRUMI</span><strong>This is a discovery and tracking workspace, not a streaming player.</strong><p>Use it to decide what to watch, remember where you are and ask better questions about what you have already seen.</p></div>
      </section>

      {related.length > 0 && <section className="container related-section"><div className="section-heading"><div className="section-heading-copy"><span className="eyebrow">SAME FREQUENCY</span><h2>If this world works for you</h2><p>Highly rated titles sharing a category with {anime.title}.</p></div><Link to={`/explore?category=${encodeURIComponent(anime.categories?.[0]?.slug || '')}`} className="text-link">Explore category <ArrowRight size={16}/></Link></div><div className="anime-grid related-grid">{related.map(item => <AnimeCard key={item.id} anime={item}/>)}</div></section>}

      <AIChatPanel anime={anime} progress={entry?.progress || 0} open={chatOpen} onClose={() => setChatOpen(false)} onRequireAuth={() => navigate('/login')} />
    </div>
  )
}

function FlameIcon() {
  return <span className="flame-mini">◆</span>
}
