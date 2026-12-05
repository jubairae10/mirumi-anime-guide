import { ArrowUpRight, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import AnimeCard from './AnimeCard'

export default function AnimeRail({ eyebrow, title, description = '', items = [], actionLabel, actionHref, ranked = false, cinematic = false }) {
  if (!items.length) return null
  return (
    <section className="rail-section container">
      <div className="section-heading">
        <div className="section-heading-copy">
          <span className="eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {actionHref && <Link to={actionHref} className="text-link">{actionLabel || 'View all'} <ChevronRight size={16} /></Link>}
      </div>
      <div className={`anime-rail ${ranked ? 'ranked-rail' : ''}`}>
        {items.map((item, index) => <AnimeCard key={item.id} anime={item} rank={ranked ? index + 1 : null} cinematic={cinematic} />)}
        {actionHref && <Link to={actionHref} className="rail-end-card"><span>Keep exploring</span><strong>{actionLabel || 'View all titles'}</strong><ArrowUpRight size={23} /></Link>}
      </div>
    </section>
  )
}
