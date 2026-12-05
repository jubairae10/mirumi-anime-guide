import { Filter, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { animeApi } from '../api'
import AnimeCard from '../components/AnimeCard'
import { CardSkeleton } from '../components/Skeletons'

const categories = ['', 'action', 'adventure', 'comedy', 'drama', 'fantasy', 'romance', 'psychological', 'sports', 'slice-of-life', 'horror']
const sorts = [['-userCount','Most popular'], ['-averageRating','Top rated'], ['-startDate','Newest'], ['canonicalTitle','A–Z']]
const quickLanes = [
  ['action', 'Adrenaline'], ['psychological', 'Mind games'], ['slice-of-life', 'Slow & warm'], ['romance', 'Romance'], ['fantasy', 'Other worlds'], ['sports', 'Competitive']
]

export default function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [category, setCategory] = useState(params.get('category') || '')
  const [sort, setSort] = useState(params.get('sort') || '-userCount')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const q = params.get('q') || ''
    const c = params.get('category') || ''
    const s = params.get('sort') || '-userCount'
    setQuery(q); setCategory(c); setSort(s); setLoading(true); setError('')
    animeApi.search({ q, category: c, sort: s, limit: 20 })
      .then(data => setItems(data.results || []))
      .catch(err => { setItems([]); setError(err.message) })
      .finally(() => setLoading(false))
  }, [params])

  const apply = (e) => {
    e?.preventDefault()
    const next = {}
    if (query.trim()) next.q = query.trim()
    if (category) next.category = category
    if (sort !== '-userCount') next.sort = sort
    setParams(next)
  }

  const clear = () => { setQuery(''); setCategory(''); setSort('-userCount'); setParams({}) }
  const activeLabel = useMemo(() => {
    if (query.trim()) return `Results for “${query.trim()}”`
    if (category) return category.replaceAll('-', ' ').replace(/\b\w/g, x => x.toUpperCase())
    if (sort === '-averageRating') return 'Top rated anime'
    if (sort === '-startDate') return 'Newest titles'
    return 'Popular across the database'
  }, [query, category, sort])

  return (
    <div className="page page-dark explore-page">
      <section className="explore-hero">
        <div className="explore-hero-grid"/>
        <div className="container explore-hero-inner">
          <span className="eyebrow">DISCOVERY INDEX</span>
          <h1>Search less.<br/><em>Notice more.</em></h1>
          <p>Use title search, genre lanes and signal-based sorting to turn a huge anime database into a shortlist worth opening.</p>
          <form className="explore-hero-search" onSubmit={apply}>
            <Search size={22}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search Attack on Titan, Frieren, Monster…"/><button className="button button-primary">Search database</button>
          </form>
          <div className="quick-lanes"><span>QUICK LANES</span>{quickLanes.map(([value,label]) => <button key={value} onClick={() => setParams({category:value})}>{label}</button>)}</div>
        </div>
      </section>

      <section className="explore-toolbar-shell">
        <div className="container">
          <form className="explore-toolbar" onSubmit={apply}>
            <div className="toolbar-title"><Sparkles size={17}/><div><strong>Refine discovery</strong><span>Make the signal narrower</span></div></div>
            <label className="search-field compact-search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Title"/></label>
            <label className="select-field"><Filter size={17}/><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c} value={c}>{c ? c.replaceAll('-', ' ').replace(/\b\w/g, x => x.toUpperCase()) : 'All genres'}</option>)}</select></label>
            <label className="select-field"><SlidersHorizontal size={17}/><select value={sort} onChange={e => setSort(e.target.value)}>{sorts.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            <button className="button button-primary" type="submit">Apply</button>
            {params.toString() && <button className="icon-btn clear-btn" type="button" onClick={clear} title="Clear filters"><X size={18}/></button>}
          </form>
        </div>
      </section>

      <section className="container results-section premium-results">
        <div className="results-head">
          <div><span className="eyebrow">RESULT SET</span><h2>{activeLabel}</h2></div>
          <div className="results-meta"><strong>{loading ? 'Scanning…' : `${items.length} titles`}</strong><span>Metadata via Kitsu</span></div>
        </div>
        {loading ? <CardSkeleton count={10}/> : error ? <div className="empty-state"><h2>Couldn’t load anime</h2><p>{error}</p></div> : items.length ? <div className="anime-grid premium-grid">{items.map((item,index) => <AnimeCard anime={item} key={item.id} rank={sort === '-userCount' && !query && !category ? index + 1 : null}/>)}</div> : <div className="empty-state"><h2>No matches</h2><p>Try a broader title or remove a filter.</p></div>}
      </section>
    </div>
  )
}
