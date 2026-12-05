import { ArrowRight, Bot, ChevronRight, Clock3, Compass, Flame, Gauge, LibraryBig, MessageCircleMore, PlayCircle, ShieldCheck, Sparkles, Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { animeApi, libraryApi } from '../api'
import AnimeRail from '../components/AnimeRail'
import { CardSkeleton } from '../components/Skeletons'
import { useAuth } from '../components/AuthProvider'

const moodVisuals = {
  hype: ['#ff4d6d', '#ff9e3d'], cozy: ['#42c6ff', '#70f0c0'], mindbend: ['#8b5cf6', '#22d3ee'],
  heartbreak: ['#f472b6', '#fb7185'], laugh: ['#facc15', '#fb7185'], romance: ['#ff6ba9', '#a78bfa'],
  dark: ['#45536a', '#7c3aed'], adventure: ['#10b981', '#3b82f6'], sports: ['#ff7a3d', '#ef4444']
}

function heroStyle(hero) {
  const url = hero?.cover || hero?.poster
  return url ? { '--hero-image': `url("${url}")` } : {}
}

function number(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  if (n > 999999) return `${(n / 1000000).toFixed(1)}M`
  if (n > 999) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}

export default function HomePage() {
  const [trending, setTrending] = useState([])
  const [top, setTop] = useState([])
  const [moods, setMoods] = useState([])
  const [library, setLibrary] = useState([])
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([animeApi.trending(20), animeApi.topRated(20), animeApi.moods()])
      .then(([a, b, c]) => { setTrending(a.results || []); setTop(b.results || []); setMoods(c || []) })
      .catch(err => setError(err.message))
  }, [])

  useEffect(() => {
    if (!user) { setLibrary([]); setStats(null); return }
    Promise.all([libraryApi.list(), libraryApi.stats()])
      .then(([list, overview]) => { setLibrary(list); setStats(overview) })
      .catch(() => { setLibrary([]); setStats(null) })
  }, [user])

  const hero = useMemo(() => trending.find(x => x.cover) || trending[0], [trending])
  const spotlightStack = trending.filter(x => x.id !== hero?.id).slice(0, 3)
  const continueItems = library.filter(x => x.status === 'watching').slice(0, 5)
  const heroRating = hero?.rating ? (Number(hero.rating) / 10).toFixed(1) : null

  return (
    <>
      <section className="hero-cinema" style={heroStyle(hero)}>
        <div className="hero-cinema-backdrop" />
        <div className="hero-cinema-vignette" />
        <div className="hero-cinema-grid" />
        <div className="container hero-cinema-inner">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="signal-dot" /> CURATED DISCOVERY · ZERO STREAMING CLUTTER</div>
            <div className="hero-title-block">
              <span className="hero-overline">Tonight's signal</span>
              <h1>Find the story that matches <em>your state of mind.</em></h1>
            </div>
            <p className="hero-lede">MIRUMI combines anime discovery, precise watch tracking and a spoiler-aware AI companion in one cinematic workspace.</p>
            <div className="hero-actions">
              <button className="button button-primary button-xl" onClick={() => navigate('/moods')}><Sparkles size={19} /> Match my mood</button>
              <button className="button button-glass button-xl" onClick={() => navigate('/explore')}><Compass size={19} /> Explore database</button>
            </div>

            {hero && (
              <Link className="hero-feature-card" to={`/anime/${hero.id}`}>
                <div className="hero-feature-poster">{hero.poster && <img src={hero.poster} alt="" />}</div>
                <div className="hero-feature-copy">
                  <span className="hero-feature-label"><Flame size={13} /> FEATURED NOW</span>
                  <strong>{hero.title}</strong>
                  <small>{[hero.start_date?.slice(0,4), hero.subtype?.toUpperCase(), hero.episode_count ? `${hero.episode_count} episodes` : null].filter(Boolean).join(' · ')}</small>
                </div>
                {heroRating && <div className="hero-feature-rating"><Star size={14} fill="currentColor" /><strong>{heroRating}</strong><span>/ 10</span></div>}
                <ChevronRight size={18}/>
              </Link>
            )}
          </div>

          <aside className="hero-signal-panel">
            <div className="signal-panel-head"><span>DISCOVERY PULSE</span><small>live metadata</small></div>
            <div className="signal-stack">
              {spotlightStack.map((item, index) => (
                <Link to={`/anime/${item.id}`} className="signal-item" key={item.id}>
                  <span className="signal-index">0{index + 1}</span>
                  <div className="signal-thumb">{item.poster && <img src={item.poster} alt="" />}</div>
                  <div className="signal-copy"><strong>{item.title}</strong><span>{item.subtype?.toUpperCase() || 'ANIME'} · {item.start_date?.slice(0,4) || '—'}</span></div>
                  <ArrowRight size={15}/>
                </Link>
              ))}
            </div>
            <div className="signal-panel-foot">
              <div><Gauge size={16}/><span>Trending titles refresh from the connected metadata service.</span></div>
            </div>
          </aside>
        </div>
      </section>

      {user && (
        <section className="container personal-command">
          <div className="command-header">
            <div><span className="eyebrow">YOUR WATCH INTELLIGENCE</span><h2>Welcome back, {user.display_name || 'viewer'}.</h2><p>Your library is more useful when it tells you what to do next.</p></div>
            <Link to="/library" className="button button-ghost">Open full library <ArrowRight size={16}/></Link>
          </div>
          <div className="command-grid">
            <div className="command-stat"><span><LibraryBig size={17}/> TRACKED</span><strong>{stats?.total_titles ?? library.length}</strong><small>titles in your universe</small></div>
            <div className="command-stat"><span><Clock3 size={17}/> PROGRESS</span><strong>{stats?.episodes_watched ?? '—'}</strong><small>episodes marked watched</small></div>
            <div className="command-stat"><span><Star size={17}/> TASTE</span><strong>{stats?.average_score ?? '—'}</strong><small>average personal score</small></div>
            <Link to="/guide" className="command-ai"><span className="ai-mini-orb"><Bot size={20}/></span><div><small>MIRUMI GUIDE</small><strong>Ask about what you're watching</strong><p>Spoiler boundary follows your progress.</p></div><ArrowRight size={19}/></Link>
          </div>
          {continueItems.length > 0 && <div className="continue-command-row">
            {continueItems.map(item => {
              const percent = item.episode_count ? Math.min(100, (item.progress / item.episode_count) * 100) : 18
              return <Link key={item.id} to={`/anime/${item.external_id}`} className="continue-command-card">
                <div className="continue-command-bg">{(item.cover_url || item.poster_url) && <img src={item.cover_url || item.poster_url} alt="" />}</div>
                <div className="continue-command-shade"/>
                <div className="continue-command-copy"><span>CONTINUE</span><strong>{item.title}</strong><small>Episode {item.progress}{item.episode_count ? ` / ${item.episode_count}` : ''}</small><div className="progress-line"><i style={{width:`${percent}%`}}/></div></div>
              </Link>
            })}
          </div>}
        </section>
      )}

      <section className="mood-deck-section container">
        <div className="section-heading">
          <div className="section-heading-copy"><span className="eyebrow">MOOD ENGINE</span><h2>Start with a feeling, not a filter.</h2><p>Genre is metadata. Mood is intent. Pick the energy you want tonight.</p></div>
          <Link to="/moods" className="text-link">Open Mood Match <ChevronRight size={16}/></Link>
        </div>
        <div className="mood-deck">
          {moods.slice(0, 6).map((mood, index) => {
            const art = trending[(index + 4) % Math.max(trending.length, 1)]
            return <Link key={mood.key} to={`/moods?mood=${mood.key}`} className="mood-deck-card" style={{'--m1': moodVisuals[mood.key]?.[0], '--m2': moodVisuals[mood.key]?.[1], '--mood-art': art?.poster ? `url("${art.poster}")` : 'none'}}>
              <div className="mood-art"/><div className="mood-card-overlay"/><span className="mood-number">0{index+1}</span><div className="mood-deck-copy"><small>MATCH MODE</small><strong>{mood.label}</strong><p>{mood.hint}</p><span className="mood-arrow"><ArrowRight size={17}/></span></div>
            </Link>
          })}
        </div>
      </section>

      {!trending.length && !error ? <section className="container loading-section"><CardSkeleton count={6}/></section> : <AnimeRail eyebrow="THE PULSE" title="What anime fans are opening right now" description="A high-signal lane ordered by community popularity." items={trending} actionHref="/explore" actionLabel="Explore all" ranked cinematic />}

      <section className="guide-showcase container">
        <div className="guide-showcase-glow"/>
        <div className="guide-showcase-copy">
          <span className="guide-badge"><ShieldCheck size={14}/> SPOILER CONTRACT ACTIVE</span>
          <span className="eyebrow">MIRUMI GUIDE</span>
          <h2>Ask the question you would normally be afraid to Google.</h2>
          <p>Clarify motives, world-building, chronology and themes while keeping the answer inside your chosen spoiler boundary.</p>
          <div className="guide-prompt-preview"><span>YOU</span><p>Why did that character make that decision in episode 18?</p></div>
          <div className="guide-prompt-preview assistant"><span>MIRUMI</span><p>I can explain it using only information available through episode 18.</p></div>
          <Link className="button button-light button-xl" to={user ? '/guide' : '/login'}>Open AI Guide <ArrowRight size={17}/></Link>
        </div>
        <div className="guide-orbit-visual" aria-hidden="true"><span className="orbit-ring ring-1"/><span className="orbit-ring ring-2"/><span className="orbit-ring ring-3"/><span className="orbit-core"><MessageCircleMore size={37}/></span><i className="orbit-node node-a"/><i className="orbit-node node-b"/><i className="orbit-node node-c"/></div>
      </section>

      <AnimeRail eyebrow="HIGH SIGNAL" title="Critically loved, community approved" description="Sorted by rating to surface titles that hold up after the hype." items={top} actionHref="/explore?sort=-averageRating" actionLabel="See top rated" />

      <section className="product-principles container">
        <article><span>01</span><PlayCircle/><h3>Discover with intent</h3><p>Search, sort or begin with the emotional energy you want instead of opening endless tabs.</p></article>
        <article><span>02</span><LibraryBig/><h3>Remember precisely</h3><p>Track status, score and exact episode progress in a personal library built around continuity.</p></article>
        <article><span>03</span><Bot/><h3>Understand safely</h3><p>Use AI as a story companion with explicit no-spoiler, progress-bounded and full-spoiler modes.</p></article>
      </section>

      {error && <div className="container error-banner">Metadata service unavailable: {error}</div>}
    </>
  )
}
