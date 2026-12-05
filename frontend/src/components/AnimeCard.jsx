import { BookmarkPlus, Check, ChevronRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

function rating10(value) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? (parsed / 10).toFixed(1) : null
}

export default function AnimeCard({ anime, compact = false, status = '', rank = null, cinematic = false }) {
  const rating = rating10(anime.rating)
  const year = anime.start_date?.slice(0, 4)
  return (
    <Link to={`/anime/${anime.id}`} className={`anime-card ${compact ? 'compact' : ''} ${cinematic ? 'cinematic' : ''}`}>
      <div className="poster-wrap">
        {anime.poster ? <img src={anime.poster} alt={`${anime.title} poster`} loading="lazy" /> : <div className="poster-fallback">M</div>}
        <div className="poster-shade" />
        <div className="poster-noise" />
        {rank != null && <span className="rank-number">{String(rank).padStart(2, '0')}</span>}
        {rating && <span className="rating-chip"><Star size={11} fill="currentColor" /> {rating}</span>}
        {status && <span className="status-chip">{status === 'completed' ? <Check size={12} /> : <BookmarkPlus size={12} />}{status}</span>}
        <div className="card-hover-panel">
          <span className="card-open">Open title <ChevronRight size={15} /></span>
          <p>{anime.synopsis ? anime.synopsis.slice(0, 115) + (anime.synopsis.length > 115 ? '…' : '') : 'Explore details, tracking and the AI Guide.'}</p>
        </div>
      </div>
      <div className="anime-card-copy">
        <h3>{anime.title}</h3>
        <p>{[anime.subtype?.toUpperCase(), year, anime.episode_count ? `${anime.episode_count} EPS` : null].filter(Boolean).join(' · ')}</p>
      </div>
    </Link>
  )
}
