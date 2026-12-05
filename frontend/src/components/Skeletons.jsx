export function CardSkeleton({ count = 6 }) {
  return <div className="skeleton-row">{Array.from({ length: count }).map((_, i) => <div className="skeleton-card" key={i}><div className="skeleton poster" /><div className="skeleton line wide" /><div className="skeleton line" /></div>)}</div>
}

export function PageLoader() {
  return <div className="page-loader"><span /><span /><span /></div>
}
