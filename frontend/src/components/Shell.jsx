import { Bot, Compass, Home, LibraryBig, LogIn, LogOut, Menu, Search, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import BrandMark from './BrandMark'
import { useAuth } from './AuthProvider'

const links = [
  ['/', 'Home', Home],
  ['/explore', 'Explore', Compass],
  ['/moods', 'Mood Match', Sparkles],
  ['/library', 'My List', LibraryBig],
  ['/guide', 'AI Guide', Bot]
]

export default function Shell({ children }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const searchRef = useRef(null)
  const { user, logout } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    const onKey = (event) => {
      if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const submitSearch = (e) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    navigate(`/explore?q=${encodeURIComponent(q)}`)
    setOpen(false)
  }

  const signOut = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="app-shell">
      <header className={`topbar ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="topbar-inner">
          <Link to="/" className="brand-link"><BrandMark /></Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                {label}
              </NavLink>
            ))}
          </nav>

          <form className="nav-search" onSubmit={submitSearch}>
            <Search size={17} />
            <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search titles, moods, worlds…" aria-label="Search anime" />
            <kbd>/</kbd>
          </form>

          <div className="nav-actions">
            {user ? (
              <button className="profile-pill" onClick={signOut} title="Sign out">
                <span className="avatar-dot">{user.display_name?.[0]?.toUpperCase() || 'U'}</span>
                <span className="profile-copy"><strong>{user.display_name || 'Viewer'}</strong><small>Synced</small></span>
                <LogOut size={15} />
              </button>
            ) : (
              <Link className="button button-small button-ghost sign-in-btn" to="/login"><LogIn size={16} /> Sign in</Link>
            )}
            <button className="icon-btn mobile-menu-btn" onClick={() => setOpen(v => !v)} aria-label="Toggle menu">
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {open && (
          <div className="mobile-drawer">
            <form className="mobile-search" onSubmit={submitSearch}>
              <Search size={18} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search anime" autoFocus />
            </form>
            <div className="mobile-drawer-links">
              {links.map(([to, label, Icon]) => (
                <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
                  <Icon size={18} /> <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <main>{children}</main>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {links.slice(0, 5).map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'active' : ''}>
            <Icon size={19} />
            <span>{label === 'Mood Match' ? 'Mood' : label === 'My List' ? 'My List' : label === 'AI Guide' ? 'Guide' : label}</span>
          </NavLink>
        ))}
      </nav>

      <footer className="footer">
        <div className="container footer-top">
          <div className="footer-brand"><BrandMark /><p>A premium discovery, tracking and story-companion workspace for anime fans.</p></div>
          <div className="footer-nav-grid">
            <div><strong>Discover</strong><Link to="/explore">Explore</Link><Link to="/moods">Mood Match</Link></div>
            <div><strong>Personal</strong><Link to="/library">My List</Link><Link to="/guide">AI Guide</Link></div>
            <div><strong>Principles</strong><span>No streaming</span><span>Spoiler-aware AI</span><span>Metadata via Kitsu</span></div>
          </div>
        </div>
        <div className="container footer-bottom"><span>© 2026 MIRUMI</span><span>Built for discovery, memory and better conversations about anime.</span></div>
      </footer>
    </div>
  )
}
