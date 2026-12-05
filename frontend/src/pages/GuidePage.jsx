import { ArrowRight, Bot, BrainCircuit, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { animeApi, libraryApi } from '../api'
import AIChatPanel from '../components/AIChatPanel'

export default function GuidePage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState(null)
  const [progress, setProgress] = useState(0)
  const [open, setOpen] = useState(false)
  const [library, setLibrary] = useState([])

  useEffect(() => { libraryApi.list().then(setLibrary).catch(()=>{}) }, [])

  const search = async (e) => {
    e?.preventDefault()
    if (!query.trim()) return
    const data = await animeApi.search({ q: query.trim(), limit: 8 })
    setResults(data.results || [])
  }

  const choose = (anime) => {
    setSelected(anime)
    const entry = library.find(x => String(x.external_id) === String(anime.id))
    setProgress(entry?.progress || 0)
    setOpen(true)
  }

  return (
    <div className="page page-dark guide-page">
      <section className="guide-hero-premium">
        <div className="guide-mesh"/>
        <div className="container guide-hero-layout">
          <div className="guide-hero-copy">
            <span className="guide-badge"><ShieldCheck size={14}/> SPOILER-AWARE CONVERSATION</span>
            <span className="eyebrow">MIRUMI GUIDE</span>
            <h1>Talk about the story.<br/><em>Not around it.</em></h1>
            <p>Ask about a confusing scene, a character decision, timeline, symbolism or world-building. MIRUMI keeps the conversation inside your spoiler boundary.</p>
            <div className="guide-mode-cards"><div><span>01</span><strong>No spoilers</strong><p>Premise-level only.</p></div><div><span>02</span><strong>My progress</strong><p>Safe through your episode.</p></div><div><span>03</span><strong>Full series</strong><p>Everything is allowed.</p></div></div>
          </div>
          <div className="guide-visual-console" aria-hidden="true">
            <div className="console-head"><span className="console-status"><i/> GUIDE ONLINE</span><small>story context engine</small></div>
            <div className="console-message user"><span>YOU</span><p>Why is this character acting differently after episode 12?</p></div>
            <div className="console-message ai"><span>MIRUMI</span><p>I can explain that without using information beyond episode 12.</p></div>
            <div className="console-boundary"><ShieldCheck size={15}/><span>Boundary locked: episode 12</span></div>
            <div className="console-orb"><BrainCircuit size={33}/></div>
          </div>
        </div>
      </section>

      <section className="container guide-search-area premium-guide-search-area">
        <div className="guide-search-heading"><span className="eyebrow">SELECT A TITLE</span><h2>What are we unpacking?</h2><p>Search your anime, then the guide opens as a focused story workspace.</p></div>
        <form className="guide-search premium-guide-search" onSubmit={search}><Search size={21}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Attack on Titan, Monster, Frieren, Steins;Gate…"/><button className="button button-primary button-large">Find title <ArrowRight size={16}/></button></form>
        {results.length > 0 && <div className="guide-results premium-guide-results">{results.map(anime => <button key={anime.id} onClick={() => choose(anime)}><div className="guide-result-art">{anime.poster && <img src={anime.poster} alt=""/>}</div><div><small>OPEN STORY WORKSPACE</small><strong>{anime.title}</strong><span>{[anime.start_date?.slice(0,4),anime.episode_count?`${anime.episode_count} episodes`:null].filter(Boolean).join(' · ')}</span></div><span className="guide-result-orb"><Bot size={18}/></span></button>)}</div>}
        {!results.length && <div className="guide-examples premium-guide-examples"><span>QUICK START</span><button onClick={()=>setQuery('Attack on Titan')}>Attack on Titan</button><button onClick={()=>setQuery('Monster')}>Monster</button><button onClick={()=>setQuery('Frieren')}>Frieren</button><button onClick={()=>setQuery('Steins Gate')}>Steins;Gate</button></div>}
      </section>
      {selected && <AIChatPanel anime={selected} progress={progress} open={open} onClose={()=>setOpen(false)} />}
    </div>
  )
}
