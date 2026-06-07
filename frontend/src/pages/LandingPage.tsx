import { useEffect, useRef, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Brain,
  Database,
  Search,
  Clock,
  Sparkles,
  ArrowRight,
  Shield,
  Terminal,
  Activity,
  ChevronRight,
  Sun,
  Moon,
  Zap,
  GitBranch,
  Layers,
  Code2,
} from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import TestimonialsCarousel from '@/components/landing/TestimonialsCarousel'
import { useTheme } from '@/hooks/useTheme'

gsap.registerPlugin(ScrollTrigger)

const TYPEWRITER_QUERIES = [
  'Why are we using SQLite + ChromaDB?',
  'What authentication mechanism did we choose?',
  'Why did we implement async SQLAlchemy?',
  'Why sentence-transformers as the default?',
  'Explain our microservice migration strategy.',
]

const FEATURES = [
  {
    icon: Database,
    title: 'Dual Storage Layer',
    description: 'SQLite as structured source of truth, ChromaDB for embedding index vector queries — both synced in real time.',
    color: 'var(--brand-primary)',
    bg: 'rgba(99,102,241,0.08)',
    border: 'rgba(99,102,241,0.2)',
  },
  {
    icon: Search,
    title: 'Semantic Similarity',
    description: 'No strict tag matching. Query with plain sentences to find equivalent architectural contexts instantly.',
    color: 'var(--brand-cyan)',
    bg: 'rgba(6,182,212,0.08)',
    border: 'rgba(6,182,212,0.2)',
  },
  {
    icon: Sparkles,
    title: 'Grounded AI Assistant',
    description: 'Chat reads matching workspace context, explains codebase logic, and cites specific decision records.',
    color: '#9333ea',
    bg: 'rgba(147,51,234,0.08)',
    border: 'rgba(147,51,234,0.2)',
  },
  {
    icon: Clock,
    title: 'Decision Timelines',
    description: 'Follow development choices step by step. Filter records by date, category, and tags visually.',
    color: '#d97706',
    bg: 'rgba(217,119,6,0.08)',
    border: 'rgba(217,119,6,0.2)',
  },
  {
    icon: GitBranch,
    title: 'Auto ADR Extraction',
    description: 'POST commit messages or discussions to the system. AI extracts and logs structured memories automatically.',
    color: '#059669',
    bg: 'rgba(5,150,105,0.08)',
    border: 'rgba(5,150,105,0.2)',
  },
  {
    icon: Shield,
    title: 'Local Embeddings',
    description: 'Complete codebase security. Use 80MB offline models locally, or upgrade to OpenAI embeddings.',
    color: '#dc2626',
    bg: 'rgba(220,38,38,0.08)',
    border: 'rgba(220,38,38,0.2)',
  },
]

const STATS = [
  { value: 12450, suffix: '+', label: 'Decisions Indexed' },
  { value: 80, suffix: '%', label: 'Onboarding Speedup' },
  { value: 50, prefix: '<', suffix: 'ms', label: 'Query Response' },
  { value: 99.9, suffix: '%', label: 'Uptime Metric' },
]

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme()
  const containerRef = useRef<HTMLDivElement>(null)
  const typewriterRef = useRef<HTMLSpanElement>(null)
  const particlesCanvasRef = useRef<HTMLCanvasElement>(null)
  const [activeTab, setActiveTab] = useState<'sqlite' | 'chroma' | 'openai'>('sqlite')
  const [scrolled, setScrolled] = useState(false)

  // Typewriter effect
  useEffect(() => {
    let currentQueryIdx = 0
    let currentText = ''
    let isDeleting = false
    let timer: ReturnType<typeof setTimeout>

    const tick = () => {
      const fullQuery = TYPEWRITER_QUERIES[currentQueryIdx]
      if (isDeleting) {
        currentText = fullQuery.substring(0, currentText.length - 1)
      } else {
        currentText = fullQuery.substring(0, currentText.length + 1)
      }
      if (typewriterRef.current) typewriterRef.current.textContent = currentText

      let delta = 75 - Math.random() * 35
      if (isDeleting) delta /= 2
      if (!isDeleting && currentText === fullQuery) { delta = 2200; isDeleting = true }
      else if (isDeleting && currentText === '') {
        isDeleting = false
        currentQueryIdx = (currentQueryIdx + 1) % TYPEWRITER_QUERIES.length
        delta = 500
      }
      timer = setTimeout(tick, delta)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])

  // Scroll header shadow
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // Floating particles canvas
  useEffect(() => {
    const canvas = particlesCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let animId: number
    let w = (canvas.width = canvas.offsetWidth)
    let h = (canvas.height = canvas.offsetHeight)

    const particles = Array.from({ length: 50 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.4 + 0.05,
    }))

    const resize = () => {
      if (!canvas) return
      w = canvas.width = canvas.offsetWidth
      h = canvas.height = canvas.offsetHeight
    }
    window.addEventListener('resize', resize)

    const animate = () => {
      ctx.clearRect(0, 0, w, h)
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = theme === 'dark'
          ? `rgba(99,102,241,${p.opacity})`
          : `rgba(79,70,229,${p.opacity * 0.6})`
        ctx.fill()
      })
      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize) }
  }, [theme])

  // GSAP scroll animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance
      gsap.from('.hero-anim', {
        y: 30, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out', delay: 0.1,
      })

      // Hero image float
      gsap.fromTo('.hero-image', { y: 0 }, {
        y: -12, duration: 3.5, repeat: -1, yoyo: true, ease: 'power1.inOut',
      })

      // Features
      gsap.from('.feature-card', {
        scrollTrigger: { trigger: '.features-section', start: 'top 82%' },
        y: 40, opacity: 0, duration: 0.55, stagger: 0.07, ease: 'power2.out',
      })

      // Steps
      gsap.from('.step-card', {
        scrollTrigger: { trigger: '.steps-section', start: 'top 80%' },
        y: 30, opacity: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out',
      })

      // Stats counter
      gsap.from('.stat-item', {
        scrollTrigger: { trigger: '.stats-section', start: 'top 90%' },
        y: 20, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out',
      })

      // CTA
      gsap.from('.cta-anim', {
        scrollTrigger: { trigger: '.cta-section', start: 'top 85%' },
        y: 25, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out',
      })
    }, containerRef)
    return () => ctx.revert()
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: '100vh',
        background: 'var(--bg-base)',
        color: 'var(--fg-primary)',
        overflowX: 'hidden',
        transition: 'background 0.4s ease, color 0.4s ease',
      }}
    >
      {/* ── Sticky Header ──────────────────────── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'var(--bg-overlay)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderBottom: '1px solid var(--border-base)',
          transition: 'all 0.3s ease',
        }}
      >
        <div className="container" style={{
          height: '48px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '26px', height: '26px', borderRadius: '6px',
              background: 'var(--fg-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Brain size={14} color="var(--bg-base)" />
            </div>
            <div>
              <p style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--fg-primary)', lineHeight: 1, letterSpacing: '-0.02em' }}>
                Codebase <span style={{ color: 'var(--brand-primary)' }}>Memory</span>
              </p>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }} className="hidden-mobile">
            {[['#features', 'Features'], ['#how-it-works', 'Workflow'], ['#testimonials', 'Reviews']].map(([href, label]) => (
              <a key={href} href={href} style={{
                fontSize: '0.75rem', fontWeight: 500, color: 'var(--fg-secondary)',
                textDecoration: 'none', transition: 'color 0.15s ease',
              }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-secondary)')}
              >{label}</a>
            ))}
            <RouterLink to="/about" style={{
              fontSize: '0.75rem', fontWeight: 500, color: 'var(--fg-secondary)',
              textDecoration: 'none', transition: 'color 0.15s ease',
            }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg-primary)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-secondary)')}
            >About</RouterLink>
          </nav>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              style={{
                width: '28px', height: '28px', borderRadius: '6px',
                border: '1px solid var(--border-base)',
                background: 'var(--bg-surface)',
                color: 'var(--fg-secondary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', transition: 'all 0.15s ease',
              }}
            >
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
            </button>
            <RouterLink
              to="/app"
              className="btn-primary"
              style={{
                padding: '0.35rem 0.875rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
              }}
            >
              Launch App
            </RouterLink>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════
          HERO SECTION (Apple-Style Center Layout)
      ══════════════════════════════════════════ */}
      <section style={{ position: 'relative', zIndex: 1, padding: '6rem 1.5rem 5rem', textAlign: 'center' }}>
        <canvas
          ref={particlesCanvasRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}
        />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          {/* Teaser Badge */}
          <div className="hero-anim" style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
            padding: '0.25rem 0.75rem',
            background: 'var(--bg-surface-3)',
            border: '1px solid var(--border-base)',
            borderRadius: '9999px',
            marginBottom: '2rem',
          }}>
            <Sparkles size={11} style={{ color: 'var(--brand-primary)' }} />
            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--fg-secondary)', letterSpacing: '0.01em' }}>
              Semantic Context layer for codebase memories
            </span>
          </div>

          {/* Headline */}
          <h1 className="hero-anim" style={{
            fontSize: 'clamp(2.5rem, 6.5vw, 4.5rem)',
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            marginBottom: '1.5rem',
            color: 'var(--fg-primary)',
          }}>
            Your codebase has a memory.<br />
            <span style={{
              background: 'linear-gradient(135deg, var(--fg-primary) 30%, var(--brand-primary) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              This is it.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="hero-anim" style={{
            fontSize: 'clamp(0.95rem, 2vw, 1.15rem)',
            color: 'var(--fg-muted)',
            lineHeight: 1.6,
            maxWidth: '620px',
            margin: '0 auto 2.5rem',
          }}>
            Stop losing architectural decisions in dead wikis. Store ADRs, technology choices, and code rules locally — then query them in plain English.
          </p>

          {/* CTAs */}
          <div className="hero-anim" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '4rem' }}>
            <RouterLink
              to="/app"
              className="btn-primary"
              style={{ padding: '0.75rem 1.75rem', fontSize: '0.9rem', borderRadius: '8px' }}
            >
              Launch App <ArrowRight size={15} />
            </RouterLink>
            <RouterLink
              to="/about"
              className="btn-secondary"
              style={{ padding: '0.75rem 1.75rem', fontSize: '0.9rem', borderRadius: '8px' }}
            >
              Explore Design
            </RouterLink>
          </div>

          {/* Terminal Typewriter */}
          <div className="hero-anim" style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-base)',
            borderRadius: '12px',
            padding: '1rem 1.25rem',
            margin: '0 auto 5rem',
            boxShadow: 'var(--shadow-lg)',
            maxWidth: '540px',
            width: '100%',
            textAlign: 'left',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', paddingBottom: '0.625rem', borderBottom: '1px solid var(--border-base)' }}>
              <Terminal size={13} style={{ color: 'var(--brand-primary)' }} />
              <span style={{ fontSize: '0.65rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--fg-muted)', fontWeight: 600 }}>
                query-registry.sh
              </span>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: '4px' }}>
                {['#ff5f57','#febc2e','#28c840'].map(c => (
                  <span key={c} style={{ width: '8px', height: '8px', borderRadius: '50%', background: c, opacity: 0.7 }} />
                ))}
              </div>
            </div>
            <p style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.8rem', minHeight: '1.4rem', display: 'flex', alignItems: 'center', color: 'var(--fg-secondary)' }}>
              <span style={{ color: 'var(--brand-primary)', fontWeight: 700, marginRight: '0.5rem' }}>$</span>
              <span ref={typewriterRef} style={{ borderRight: '2px solid var(--brand-primary)', paddingRight: '2px' }} className="cursor-blink" />
            </p>
          </div>

          {/* High-Fidelity App Preview Frame (Cohesion anchor) */}
          <div className="hero-image" style={{
            width: '100%',
            maxWidth: '880px',
            margin: '0 auto',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            borderRadius: '16px',
            padding: '6px',
            boxShadow: 'var(--shadow-lg)',
            position: 'relative',
          }}>
            {/* Window chrome topbar */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 14px', borderBottom: '1px solid var(--border-base)',
              background: 'var(--bg-surface-2)', borderTopLeftRadius: '12px', borderTopRightRadius: '12px'
            }}>
              {['#ff5f57','#febc2e','#28c840'].map(c => (
                <span key={c} style={{ width: '9px', height: '9px', borderRadius: '50%', background: c }} />
              ))}
              <span style={{ fontSize: '0.68rem', color: 'var(--fg-muted)', marginLeft: '12px', fontFamily: 'JetBrains Mono, monospace' }}>
                localhost:3000/app/dashboard
              </span>
            </div>
            {/* Window Content */}
            <div style={{
              display: 'flex', height: '360px',
              background: 'var(--bg-base)', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px',
              overflow: 'hidden', textAlign: 'left'
            }}>
              {/* Sidebar Mock */}
              <div style={{
                width: '180px', background: 'var(--bg-surface)',
                borderRight: '1px solid var(--border-base)', padding: '1rem',
                display: 'flex', flexDirection: 'column', gap: '4px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <div style={{ width: '22px', height: '22px', borderRadius: '5px', background: 'var(--fg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Brain size={11} color="var(--bg-base)" />
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800 }}>Codebase Memory</span>
                </div>
                {['Dashboard', 'Decisions', 'Timeline', 'Semantic Search', 'Memory Chat'].map((item, idx) => (
                  <div key={item} style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.45rem 0.5rem', borderRadius: '6px',
                    fontSize: '0.7rem', fontWeight: idx === 0 ? 700 : 500,
                    background: idx === 0 ? 'var(--sidebar-active-bg)' : 'transparent',
                    color: idx === 0 ? 'var(--sidebar-active-text)' : 'var(--fg-muted)',
                  }}>
                    <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: idx === 0 ? 'var(--brand-primary)' : 'transparent' }} />
                    {item}
                  </div>
                ))}
              </div>
              {/* Content Panel Mock */}
              <div style={{ flex: 1, padding: '1.25rem', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 800 }}>Dashboard</h4>
                    <p style={{ fontSize: '0.625rem', color: 'var(--fg-muted)' }}>Project memory indicators</p>
                  </div>
                  <div style={{ padding: '0.35rem 0.65rem', borderRadius: '5px', background: 'var(--brand-primary)', color: '#fff', fontSize: '0.625rem', fontWeight: 700 }}>
                    + Add Decision
                  </div>
                </div>
                {/* Stats cards inside mock */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.625rem', marginBottom: '1rem' }}>
                  {[
                    { label: 'Total Decisions', val: '1,247', color: 'var(--brand-primary)' },
                    { label: 'Categories', val: '8', color: 'var(--brand-cyan)' },
                    { label: 'Query Speed', val: '< 45ms', color: '#10b981' },
                  ].map(({ label, val, color }) => (
                    <div key={label} style={{ padding: '0.625rem 0.75rem', background: 'var(--bg-surface)', border: '1px solid var(--border-base)', borderRadius: '8px' }}>
                      <p style={{ fontSize: '0.55rem', color: 'var(--fg-muted)', fontWeight: 600 }}>{label}</p>
                      <p style={{ fontSize: '1.1rem', fontWeight: 800, color, letterSpacing: '-0.02em', marginTop: '2px' }}>{val}</p>
                    </div>
                  ))}
                </div>
                {/* Table Mock */}
                <div style={{ padding: '0.875rem', background: 'var(--bg-surface)', border: '1px solid var(--border-base)', borderRadius: '8px' }}>
                  <p style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--fg-secondary)', marginBottom: '0.5rem' }}>Recent Ingested Decisions</p>
                  {[
                    { cat: 'Architecture', title: 'Implement SQLite + ChromaDB dual store sync logic' },
                    { cat: 'Security', title: 'Rotate API access tokens using JWKS configuration' },
                  ].map((d, i) => (
                    <div key={d.title} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.4rem 0', borderBottom: i === 0 ? '1px solid var(--border-base)' : 'none' }}>
                      <span style={{ fontSize: '0.55rem', padding: '1px 5px', borderRadius: '3px', background: 'rgba(59,130,246,0.1)', color: 'var(--brand-primary)', fontWeight: 700 }}>{d.cat}</span>
                      <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--fg-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust Bar ──────────────────────── */}
      <section style={{ position: 'relative', zIndex: 1, padding: '2rem 1.5rem', borderTop: '1px solid var(--border-base)', borderBottom: '1px solid var(--border-base)', background: 'var(--bg-surface)' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <p style={{ textAlign: 'center', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '1.25rem' }}>
            Built with production infrastructure integrations
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2.5rem', flexWrap: 'wrap', opacity: 0.75 }}>
            {[
              { name: 'FastAPI', icon: Zap, color: '#059669' },
              { name: 'ChromaDB', icon: Database, color: '#6366f1' },
              { name: 'SQLite', icon: Layers, color: '#0891b2' },
              { name: 'OpenAI', icon: Sparkles, color: '#9333ea' },
              { name: 'React 19', icon: Code2, color: '#0284c7' },
            ].map(({ name, icon: Icon, color }) => (
              <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Icon size={13} style={{ color }} />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--fg-primary)' }}>{name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ─────────────────── */}
      <section id="features" className="features-section" style={{ position: 'relative', zIndex: 1, padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: '520px', margin: '0 auto 3.5rem' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.75rem' }}>
              Advanced System
            </p>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '1rem' }}>
              Designed for reliability and query speed
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', lineHeight: 1.6 }}>
              Stop burying critical architecture choices in dead wikis. Make codebase memory active and queryable.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {FEATURES.map(({ icon: Icon, title, description, color }) => (
              <div
                key={title}
                className="feature-card premium-card"
                style={{ padding: '1.25rem', border: '1px solid var(--border-base)', borderRadius: '10px' }}
              >
                <div style={{
                  width: '38px', height: '38px', borderRadius: '8px',
                  background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1rem',
                }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--fg-primary)' }}>
                  {title}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--fg-muted)', lineHeight: 1.6 }}>
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Code Showcase (Dual Store, Syntax Colorized) ── */}
      <section style={{ position: 'relative', zIndex: 1, padding: '5rem 1.5rem', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-base)', borderBottom: '1px solid var(--border-base)' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '4rem', flexWrap: 'wrap' }}>
          {/* Left */}
          <div style={{ flex: 1, minWidth: '280px' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.75rem' }}>
              Synchronized Ingestion
            </p>
            <h2 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '1rem' }}>
              Dual-store synchronization
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              The backend handles updates simultaneously across relational tables and vector databases — ensuring no data divergence.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                { key: 'sqlite', label: 'SQLite Relational Ingestion', desc: 'Async ACID-safe structured logs' },
                { key: 'chroma', label: 'ChromaDB Vector Store', desc: 'Dense semantic representations' },
                { key: 'openai', label: 'Embedding Backend Select', desc: 'Configure local or OpenAI models' },
              ].map(({ key, label, desc }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as any)}
                  style={{
                    textAlign: 'left',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    border: activeTab === key ? '1px solid var(--border-strong)' : '1px solid transparent',
                    background: activeTab === key ? 'var(--bg-base)' : 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '0.8rem', fontWeight: 700, color: activeTab === key ? 'var(--brand-primary)' : 'var(--fg-secondary)', marginBottom: '1px' }}>
                      {label}
                    </p>
                    <p style={{ fontSize: '0.68rem', color: 'var(--fg-muted)' }}>{desc}</p>
                  </div>
                  {activeTab === key && <ChevronRight size={13} style={{ color: 'var(--brand-primary)', flexShrink: 0 }} />}
                </button>
              ))}
            </div>
          </div>

          {/* Right - Code Panel (Syntax Highlighted) */}
          <div style={{
            flex: 1, minWidth: '280px',
            background: '#09090b', borderRadius: '12px',
            border: '1px solid var(--border-strong)',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-lg)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-base)' }}>
              {['#ff5f57','#febc2e','#28c840'].map(c => (
                <span key={c} style={{ width: '9px', height: '9px', borderRadius: '50%', background: c }} />
              ))}
              <span style={{ marginLeft: '0.5rem', fontSize: '0.65rem', fontFamily: 'JetBrains Mono,monospace', color: 'var(--fg-muted)' }}>
                app/services/decision_service.py
              </span>
            </div>

            {activeTab === 'sqlite' && (
              <pre style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: '0.72rem', lineHeight: 1.6, overflowX: 'auto', margin: 0 }}>
                <code>
                  <span className="code-keyword">async def</span> <span className="code-function">create_decision</span>(<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;db: AsyncSession,<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;decision: DecisionCreate<br />
                  ):<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-comment"># 1. Save to SQLite Relational DB</span><br />
                  &nbsp;&nbsp;&nbsp;&nbsp;db_obj = <span className="code-class">Decision</span>(**decision.model_dump())<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;db.add(db_obj)<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-keyword">await</span> db.commit()<br />
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-comment"># 2. Synchronize to ChromaDB</span><br />
                  &nbsp;&nbsp;&nbsp;&nbsp;embedding = <span className="code-keyword">await</span> <span className="code-function">get_embedding</span>(<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;db_obj.content<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;)<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-keyword">await</span> chroma_store.add_document(<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;id=<span className="code-builtin">str</span>(db_obj.id),<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;text=db_obj.content,<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;metadata={'{'}<span className="code-string">"category"</span>{':'} db_obj.category{'}'}<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;)
                </code>
              </pre>
            )}
            {activeTab === 'chroma' && (
              <pre style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: '0.72rem', lineHeight: 1.6, overflowX: 'auto', margin: 0 }}>
                <code>
                  <span className="code-comment"># chroma_store.py</span><br />
                  <span className="code-keyword">def</span> <span className="code-function">query_similarity</span>(<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-builtin">self</span>,<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;embedding: <span className="code-builtin">list</span>[<span className="code-builtin">float</span>],<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;limit: <span className="code-builtin">int</span> = 5<br />
                  ) -&gt; <span className="code-builtin">list</span>[<span className="code-builtin">dict</span>]:<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;results = <span className="code-builtin">self</span>.collection.query(<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;query_embeddings=[embedding],<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;n_results=limit,<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;include=[<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="code-string">"documents"</span>,<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="code-string">"metadatas"</span>,<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="code-string">"distances"</span><br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;]<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;)<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-keyword">return</span> results
                </code>
              </pre>
            )}
            {activeTab === 'openai' && (
              <pre style={{ fontFamily: 'JetBrains Mono,monospace', fontSize: '0.72rem', lineHeight: 1.6, overflowX: 'auto', margin: 0 }}>
                <code>
                  <span className="code-comment"># embedding_service.py</span><br />
                  <span className="code-keyword">class</span> <span className="code-class">EmbeddingBackend</span>(<span className="code-builtin">str</span>, <span className="code-class">Enum</span>):<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;LOCAL  = <span className="code-string">"local"</span>   <span className="code-comment"># offline model</span><br />
                  &nbsp;&nbsp;&nbsp;&nbsp;OPENAI = <span className="code-string">"openai"</span>  <span className="code-comment"># text-embedding-3-small</span><br />
                  <br />
                  <span className="code-keyword">async def</span> <span className="code-function">get_embedding</span>(text: <span className="code-builtin">str</span>) -&gt; <span className="code-builtin">list</span>[<span className="code-builtin">float</span>]:<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-keyword">if</span> settings.backend == <span className="code-class">EmbeddingBackend</span>.LOCAL:<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="code-keyword">return</span> local_model.encode(text)<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-keyword">return</span> <span className="code-keyword">await</span> <span className="code-function">openai_embed</span>(text)<br />
                  <br />
                  <span className="code-comment"># Configure backend in .env file:</span><br />
                  <span className="code-comment"># EMBEDDING_BACKEND=local</span>
                </code>
              </pre>
            )}
          </div>
        </div>
      </section>

      {/* ── Workflow Steps ───────────────────── */}
      <section id="how-it-works" className="steps-section" style={{ position: 'relative', zIndex: 1, padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: '520px', margin: '0 auto 3.5rem' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.75rem' }}>
              Active Flow
            </p>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '1rem' }}>
              Three steps to persistent context
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', lineHeight: 1.6 }}>
              Integrate metadata catalogs into daily code operations seamlessly.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            {[
              {
                num: '01',
                icon: Code2,
                title: 'Record Architecture Logs',
                desc: 'Write decisions via the dashboard UI or automate ingestion through Git commit hooks and pull requests.',
                color: 'var(--brand-primary)',
              },
              {
                num: '02',
                icon: Database,
                title: 'Synchronized Indexing',
                desc: 'The backend encodes content using embedding models, indexing vector representations while storing metadata in SQLite.',
                color: 'var(--brand-cyan)',
              },
              {
                num: '03',
                icon: Sparkles,
                title: 'Query Decision History',
                desc: 'Use the Memory Chat assistant to locate development logic. The answer is grounded in history and cites sources.',
                color: '#9333ea',
              },
            ].map(({ num, icon: Icon, title, desc, color }) => (
              <div key={num} className="step-card premium-card" style={{ padding: '1.5rem', border: '1px solid var(--border-base)', borderRadius: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '8px',
                    background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={18} style={{ color }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--fg-muted)', fontWeight: 700 }}>
                    STEP {num}
                  </span>
                </div>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                  {title}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--fg-muted)', lineHeight: 1.6 }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
          {/* Example Workflows: quick patterns teams can follow */}
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--fg-primary)' }}>Example Workflows</h3>
            <p style={{ color: 'var(--fg-muted)', marginBottom: '1rem' }}>Helpful, reproducible workflows your hackathon team can follow to prepare demos and productionize quickly.</p>

            <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
              <div className="card-hover" style={{ padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-base)', background: 'var(--bg-surface)' }}>
                <h4 style={{ marginBottom: '0.5rem', fontWeight: 800 }}>Quick Demo Flow</h4>
                <p style={{ color: 'var(--fg-secondary)', marginBottom: '0.5rem' }}>Fast path to a working demo that you can present in 3 minutes.</p>
                <ol style={{ color: 'var(--fg-muted)', lineHeight: 1.6 }}>
                  <li>Prepare a small dataset with 10–50 sample entries.</li>
                  <li>Run backend locally and ingest samples via the API.</li>
                  <li>Open the UI and show semantic search + a saved decision flow.</li>
                </ol>
              </div>

              <div className="card-hover" style={{ padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-base)', background: 'var(--bg-surface)' }}>
                <h4 style={{ marginBottom: '0.5rem', fontWeight: 800 }}>Ingest → Index → Query</h4>
                <p style={{ color: 'var(--fg-secondary)', marginBottom: '0.5rem' }}>A reproducible pipeline for data onboarding and evaluation.</p>
                <ol style={{ color: 'var(--fg-muted)', lineHeight: 1.6 }}>
                  <li>Normalize source content and create metadata (author, date, category).</li>
                  <li>Use the embedding backend to index documents into ChromaDB.</li>
                  <li>Run similarity queries and verify top-k recall against expected examples.</li>
                </ol>
              </div>

              <div className="card-hover" style={{ padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-base)', background: 'var(--bg-surface)' }}>
                <h4 style={{ marginBottom: '0.5rem', fontWeight: 800 }}>CI-driven Ingestion</h4>
                <p style={{ color: 'var(--fg-secondary)', marginBottom: '0.5rem' }}>Automate ingestion from commits or PRs so memory stays current.</p>
                <ol style={{ color: 'var(--fg-muted)', lineHeight: 1.6 }}>
                  <li>Add a lightweight GitHub Action that extracts decision files on merge.</li>
                  <li>Call the backend ingestion endpoint (authenticated) to add/update documents.</li>
                  <li>Run nightly checks to validate index health (document count, top-k tests).</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Hackathon Team / Recommendations ───────────────────── */}
      <section id="hackathon-team" style={{ position: 'relative', zIndex: 1, padding: '4rem 1.5rem', background: 'linear-gradient(180deg, var(--bg-surface) 0%, transparent 100%)' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.5rem' }}>Hackathon Team</p>
          <h2 style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)', fontWeight: 800, marginBottom: '1rem' }}>Meet the Crew — Ready for the Hackathon</h2>
          <p style={{ color: 'var(--fg-muted)', marginBottom: '1.5rem' }}>Team members, roles, and focused recommendations to ship fast and reliable demos.</p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <div className="card-hover" style={{ width: '320px', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-base)', background: 'var(--bg-surface)' }}>
              <h3 style={{ marginBottom: '0.25rem', fontWeight: 800 }}>Hashir Ahmad</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', marginBottom: '0.75rem' }}>Project Lead — architecting ingestion, embeddings, and demo flows.</p>
              <ul style={{ textAlign: 'left', fontSize: '0.9rem', color: 'var(--fg-secondary)', lineHeight: 1.5 }}>
                <li>Focus: reliable demo ingestion + fast query path.</li>
                <li>Recommendation: prepare a synthetic dataset and end-to-end demo script.</li>
                <li>Action: validate backend endpoints and tidy env configs.</li>
              </ul>
            </div>

            <div className="card-hover" style={{ width: '320px', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-base)', background: 'var(--bg-surface)' }}>
              <h3 style={{ marginBottom: '0.25rem', fontWeight: 800 }}>Hammad Khan</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', marginBottom: '0.75rem' }}>Frontend & UX — polish landing and interaction flows.</p>
              <ul style={{ textAlign: 'left', fontSize: '0.9rem', color: 'var(--fg-secondary)', lineHeight: 1.5 }}>
                <li>Focus: hero interactions, smooth scroll, and responsive polish.</li>
                <li>Recommendation: craft short guided walkthrough and highlight the quick wins.</li>
                <li>Action: finalize landing animations and prepare screenshots for slides.</li>
              </ul>
            </div>
          </div>

          <div style={{ maxWidth: '720px', margin: '0 auto', textAlign: 'left' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '0.5rem' }}>Strong Recommendations</h4>
            <ol style={{ color: 'var(--fg-secondary)', lineHeight: 1.6 }}>
              <li>Define a 3-minute demo script and assign checkpoints to each teammate.</li>
              <li>Keep the demo dataset small and reproducible; include a README for running it locally.</li>
              <li>Prioritize a single measurable feature (e.g., semantic search latency under 100ms).</li>
              <li>Record short screencasts of the core flows for backup if live demo fails.</li>
            </ol>
          </div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────── */}
      <section id="testimonials" style={{ position: 'relative', zIndex: 1, padding: '5rem 1.5rem', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-base)', borderBottom: '1px solid var(--border-base)' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.5rem' }}>Reviews</p>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em' }}>
              Trusted by engineering teams
            </h2>
          </div>
          <TestimonialsCarousel centered />
        </div>
      </section>

      {/* ── Stats Section ─────────────────────── */}
      <section className="stats-section" style={{ position: 'relative', zIndex: 1, padding: '4rem 1.5rem' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '2rem', textAlign: 'center' }}>
            {STATS.map(({ value, suffix, prefix, label }) => (
              <div key={label} className="stat-item">
                <div style={{
                  fontSize: 'clamp(2rem, 4vw, 3rem)',
                  fontWeight: 800,
                  letterSpacing: '-0.03em',
                  marginBottom: '0.25rem',
                  color: 'var(--brand-primary)',
                }}>
                  {prefix}{value}{suffix}
                </div>
                <p style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--fg-muted)' }}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────── */}
      <section className="cta-section" style={{ position: 'relative', zIndex: 1, padding: '5rem 1.5rem', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-base)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div
            className="cta-anim"
            style={{
              borderRadius: '16px',
              padding: '3rem 2rem',
              textAlign: 'center',
              background: 'var(--bg-base)',
              border: '1px solid var(--border-base)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.75rem' }}>
              Context Ingestion
            </p>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '1rem' }}>
              Integrate persistent context coordinates
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', lineHeight: 1.6, maxWidth: '500px', margin: '0 auto 2rem' }}>
              Log decisions in a dual-storage index and query them naturally. Stop context rot.
            </p>
            <div style={{ display: 'flex', gap: '0.875rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <RouterLink
                to="/app"
                className="btn-primary"
                style={{ padding: '0.75rem 1.5rem', fontSize: '0.875rem', borderRadius: '8px' }}
              >
                Launch App <ArrowRight size={15} />
              </RouterLink>
              <RouterLink
                to="/about"
                className="btn-secondary"
                style={{ padding: '0.75rem 1.5rem', fontSize: '0.875rem', borderRadius: '8px' }}
              >
                System Design
              </RouterLink>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────── */}
      <footer style={{
        position: 'relative',
        zIndex: 1,
        borderTop: '1px solid var(--border-base)',
        background: 'var(--bg-surface)',
        padding: '2rem 1.5rem',
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '24px', height: '24px', borderRadius: '6px',
              background: 'var(--fg-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Brain size={12} color="var(--bg-base)" />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--fg-secondary)' }}>Codebase Memory</span>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem' }}>
            {[['#features','Features'],['#how-it-works','Workflow'],['/about','About'],['/app','Dashboard']].map(([href, label]) => (
              href.startsWith('/') ? (
                <RouterLink key={href} to={href} style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', fontWeight: 500, textDecoration: 'none', transition: 'color 0.15s ease' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--brand-primary)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-muted)')}
                >{label}</RouterLink>
              ) : (
                <a key={href} href={href} style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', fontWeight: 500, textDecoration: 'none', transition: 'color 0.15s ease' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--brand-primary)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-muted)')}
                >{label}</a>
              )
            ))}
          </div>

          <p style={{ fontSize: '0.7rem', color: 'var(--fg-subtle)' }}>
            © {new Date().getFullYear()} Codebase Memory. MIT License.
          </p>
        </div>
      </footer>
    </div>
  )
}
