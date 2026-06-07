import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import {
  LayoutDashboard,
  BookOpen,
  Plus,
  Clock,
  MessageSquare,
  Settings,
  Brain,
  Search,
  Sun,
  Moon,
  ExternalLink,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme } from '@/hooks/useTheme'

const navItems = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/decisions', label: 'Decisions', icon: BookOpen },
  { to: '/decisions/new', label: 'Add Decision', icon: Plus },
  { to: '/timeline', label: 'Timeline', icon: Clock },
  { to: '/search', label: 'Semantic Search', icon: Search },
  { to: '/chat', label: 'Memory Chat', icon: MessageSquare },
]

const bottomItems = [
  { to: '/settings', label: 'Settings', icon: Settings },
]

function getPageTitle(pathname: string): string {
  if (pathname === '/app') return 'Dashboard'
  if (pathname.startsWith('/decisions/new')) return 'Add Decision'
  if (pathname.startsWith('/decisions/') && pathname.length > '/decisions/'.length) return 'Decision Detail'
  if (pathname.startsWith('/decisions')) return 'Decisions'
  if (pathname === '/timeline') return 'Timeline'
  if (pathname === '/search') return 'Semantic Search'
  if (pathname === '/chat') return 'Memory Chat'
  if (pathname === '/settings') return 'Settings'
  return 'Codebase Memory AI'
}

export default function Layout() {
  const { theme, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const sidebarRef = useRef<HTMLElement | null>(null)

  // Load persisted sidebar collapsed state
  useEffect(() => {
    try {
      const saved = localStorage.getItem('sidebarCollapsed')
      if (saved !== null) setSidebarCollapsed(saved === 'true')
    } catch (e) { /* ignore */ }
  }, [])

  // Persist collapsed state
  useEffect(() => {
    try { localStorage.setItem('sidebarCollapsed', String(sidebarCollapsed)) } catch (e) {}
  }, [sidebarCollapsed])

  // Close mobile nav when route changes
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Focus trap for mobile sidebar
  useEffect(() => {
    if (!mobileOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const sidebar = document.querySelector('.main-sidebar') as HTMLElement | null
    if (!sidebar) return

    const focusable = sidebar.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    first?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      if (!first || !last) return
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previouslyFocused?.focus()
    }
  }, [mobileOpen])

  // Measure sidebar width and set CSS variable for pixel-perfect push distance
  useEffect(() => {
    const el = sidebarRef.current || document.querySelector('.main-sidebar') as HTMLElement | null
    if (!el) return

    const update = () => {
      try {
        const w = el.clientWidth || 0
        if (w && typeof document !== 'undefined') {
          document.documentElement.style.setProperty('--mobile-sidebar-width', `${w}px`)
        }
      } catch (e) { /* ignore */ }
    }

    update()
    const ro = (window as any).ResizeObserver ? new (window as any).ResizeObserver(update) : null
    if (ro) ro.observe(el)
    window.addEventListener('resize', update)

    return () => {
      if (ro) ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [sidebarCollapsed])
  return (
    <div
      className={"app-shell" + (mobileOpen ? ' mobile-open' : '')}
      style={{
        display: 'flex',
        height: '100vh',
        background: 'var(--bg-base)',
        color: 'var(--fg-primary)',
        overflow: mobileOpen ? 'hidden' : 'auto',
      }}
    >
      {/* ── Sidebar ───────────────────────────────── */}
      <aside
        ref={sidebarRef}
        className={"sidebar main-sidebar" + (mobileOpen ? ' mobile-open' : '') + (sidebarCollapsed ? ' collapsed' : '')}
        role={mobileOpen ? 'dialog' : 'navigation'}
        aria-modal={mobileOpen ? 'true' : undefined}
        aria-hidden={mobileOpen ? 'false' : undefined}
      >
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark"><Brain size={18} /></div>
            <div className="brand-text">
              <p className="brand-title">Codebase <span className="brand-accent">Memory</span></p>
              <p className="brand-sub">AI Decision Store</p>
            </div>
          </div>
          <button
            aria-label="Collapse sidebar"
            onClick={() => setSidebarCollapsed(s => !s)}
            className="sidebar-collapse-toggle"
          >
            <ChevronRight size={16} style={{ transform: sidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 180ms ease' }} />
          </button>
        </div>

        <nav className="nav-group" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => cn('nav-item', isActive && 'active')}>
              <span className="nav-icon"><Icon size={16} /></span>
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={toggleTheme} className="footer-action" aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <NavLink to="/" className="footer-action" aria-label="Exit app">
              <ExternalLink size={16} />
            </NavLink>
          </div>

          <div className="sidebar-meta">
            <div className="avatar">CM</div>
            <div className="version">v1.0.0</div>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop when sidebar open */}
      {mobileOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden={false}
          role="button"
          aria-label="Close navigation"
        />
      )}

      {/* ── Main Area ─────────────────────────────── */}
      <div className={"main-area" + (sidebarCollapsed ? ' expanded' : '')} style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        {/* Top Bar */}
        <header
          className="topbar"
          style={{
            height: '57px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 1.5rem',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((s) => !s)}
              className="mobile-nav-toggle"
              aria-label="Toggle navigation"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
            </button>
              {/* Desktop collapse toggle */}
              <button
                onClick={() => setSidebarCollapsed(s => !s)}
                className="desktop-collapse-toggle"
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-pressed={sidebarCollapsed}
                style={{ marginLeft: 6, background: 'transparent', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '6px' }}
              >
                <ChevronRight size={16} style={{ transform: sidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 180ms ease' }} />
              </button>
            <span style={{ fontSize: '0.75rem', color: 'var(--fg-subtle)' }}>App</span>
            <ChevronRight size={12} style={{ color: 'var(--fg-subtle)' }} />
            <span
              style={{
                fontSize: '0.875rem',
                fontWeight: 700,
                color: 'var(--fg-primary)',
                letterSpacing: '-0.01em',
              }}
            >
              {getPageTitle(pathname)}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <NavLink
              to="/decisions/new"
              className="btn-primary"
              style={{
                padding: '0.4rem 0.875rem',
                borderRadius: '8px',
                fontSize: '0.8rem',
              }}
            >
              <Plus size={13} />
              Add Decision
            </NavLink>
            <NavLink to="/decisions/new" className="add-decision-compact" aria-label="Add Decision">
              <Plus size={18} />
            </NavLink>
          </div>
        </header>

        {/* Page content */}
        <main
          style={{
            flex: 1,
            overflowY: 'auto',
            background: 'var(--bg-base)',
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
