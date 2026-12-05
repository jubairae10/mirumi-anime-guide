import { ArrowRight, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { animeApi } from '../api'
import AnimeCard from '../components/AnimeCard'
import { CardSkeleton } from '../components/Skeletons'

const moodIcons = { hype:'⚡', cozy:'☕', mindbend:'◈', heartbreak:'♡', laugh:'☀', romance:'♥', dark:'◐', adventure:'✦', sports:'▲' }
const moodPalettes = {
  hype:['#ff365f','#ff8b38'], cozy:['#3bc9ff','#5ee6b5'], mindbend:['#8a5cf6','#1fd2f2'], heartbreak:['#f166ba','#ff6e88'], laugh:['#ffd34a','#ff8c42'], romance:['#ff5d9e','#9f75ff'], dark:['#536075','#7b44d9'], adventure:['#22c58b','#3787ff'], sports:['#ff7a36','#e94057']
}

export default function MoodPage() {
  const [params, setParams] = useSearchParams()
  const [moods, setMoods] = useState([])
  const [visuals, setVisuals] = useState([])
  const [selected, setSelected] = useState(params.get('mood') || '')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([animeApi.moods(), animeApi.trending(12)])
      .then(([m, t]) => { setMoods(m); setVisuals(t.results || []) })
      .catch(err => setError(err.message))
  }, [])

  useEffect(() => {
    const mood = params.get('mood') || ''
    setSelected(mood)
    if (!mood) { setItems([]); return }
    setLoading(true); setError('')
    animeApi.mood(mood, 20).then(data => setItems(data.results || [])).catch(err => setError(err.message)).finally(() => setLoading(false))
  }, [params])

  const choose = mood => setParams({ mood })
  const current = moods.find(m => m.key === selected)

  return (
    <div className="page page-dark mood-page">
      <section className="mood-hero-premium">
        <div className="mood-aurora aurora-a"/><div className="mood-aurora aurora-b"/>
        <div className="container mood-hero-premium-inner">
          <div className="mood-hero-copy"><span className="eyebrow">MOOD MATCH · EXPERIMENTAL DISCOVERY</span><h1>Tell us the <em>feeling.</em><br/>We’ll find the world.</h1><p>Genres describe what a show contains. Mood Match starts from what you want the experience to do to you.</p></div>
          <div className="mood-orbit-map" aria-hidden="true"><span className="mood-orbit-core"><Sparkles size={26}/></span>{moods.slice(0,6).map((m,index)=><i key={m.key} className={`mood-orbit-dot dot-${index+1}`}>{moodIcons[m.key]}</i>)}</div>
        </div>
      </section>

      <section className="container mood-selector-section">
        <div className="mood-selector-grid">
          {moods.map((mood,index) => {
            const art = visuals[index % Math.max(visuals.length,1)]?.poster
            const palette = moodPalettes[mood.key] || ['#8b5cf6','#38bdf8']
            return <button key={mood.key} className={`mood-choice-premium ${selected === mood.key ? 'active' : ''}`} onClick={() => choose(mood.key)} style={{'--mood-a':palette[0],'--mood-b':palette[1],'--mood-bg':art?`url("${art}")`:'none'}}>
              <span className="mood-choice-bg"/><span className="mood-choice-shade"/><span className="mood-choice-icon">{moodIcons[mood.key] || '✦'}</span><div><small>MODE {String(index+1).padStart(2,'0')}</small><strong>{mood.label}</strong><p>{mood.hint}</p></div><span className="mood-choice-arrow"><ArrowRight size={17}/></span>
            </button>
          })}
        </div>
      </section>

      <section className="container mood-results premium-results">
        {selected ? <div className="results-head"><div><span className="eyebrow">YOUR CURRENT FREQUENCY</span><h2>{current?.label || 'Recommendations'}</h2><p>{current?.hint}</p></div><span className="results-tag"><Sparkles size={14}/> mood translated to metadata</span></div> : <div className="mood-placeholder"><span className="ai-orb large"><Sparkles size={28}/></span><h2>Choose a mood above</h2><p>Your recommendation lane will assemble here.</p></div>}
        {loading ? <CardSkeleton count={10}/> : error ? <div className="error-banner">{error}</div> : selected && <div className="anime-grid premium-grid">{items.map((item,index) => <AnimeCard key={item.id} anime={item} rank={index+1}/>)}</div>}
      </section>
    </div>
  )
}
