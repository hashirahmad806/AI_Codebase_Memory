import { useEffect, useRef, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Brain, Cpu, Code2, Users2, CheckCircle2, Database, Search,
  Sparkles, ArrowRight, Sun, Moon, Shield, Zap,
} from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import TestimonialsCarousel from '@/components/landing/TestimonialsCarousel'
import { useTheme } from '@/hooks/useTheme'

gsap.registerPlugin(ScrollTrigger)

const VALUES = [
  {
    icon: Cpu, title: 'AI Native Architecture',
    description: 'Documentation must live in vector coordinates and be readable in natural language, not buried in static wiki articles.',
    color: 'var(--brand-primary)', bg: 'rgba(99,102,241,0.08)', border: 'rgba(99,102,241,0.2)',
  },
  {
    icon: Shield, title: 'Offline First & Secure',
    description: 'Protecting intellectual property. Fully local model support guarantees complete code context privacy within your workspace.',
    color: '#059669', bg: 'rgba(5,150,105,0.08)', border: 'rgba(5,150,105,0.2)',
  },
  {
    icon: Zap, title: 'Zero Latency Syncing',
    description: 'Dual-sync write buffers ensure transactional safety in SQLite while indexing semantic coordinates in ChromaDB concurrently.',
    color: '#d97706', bg: 'rgba(217,119,6,0.08)', border: 'rgba(217,119,6,0.2)',
  },
  {
    icon: Users2, title: 'Reduced Developer Friction',
    description: 'Solve the context gap. Help engineers understand codebase histories from day one, not month three.',
    color: 'var(--brand-cyan)', bg: 'rgba(6,182,212,0.08)', border: 'rgba(6,182,212,0.2)',
  },
]

const TEAM = [
  {
    name: 'Alexander Wright', role: 'Creator & Chief Architect',
    bio: 'Spent 10 years building AI-assisted IDE plug-ins and custom compiler design tools. Passionate about offline LLMs and semantic search structures.',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80',
    github: '#', twitter: '#',
  },
  {
    name: 'Sofia Martinez', role: 'Lead ML Engineer',
    bio: 'Specialist in lightweight embeddings and offline text-vector quantization. Tuned the local sentence-transformers backend integration.',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&h=150&q=80',
    github: '#', twitter: '#',
  },
]

const TECH_SPECS = [
  { title: 'SQLite Asynchronous Engine', desc: 'Reliable transactional storage powered by async SQLAlchemy routing with ACID guarantees.' },
  { title: 'ChromaDB Similarity Collections', desc: 'Local vector representations for sub-millisecond semantic retrieval triggers.' },
  { title: 'Local Quantized Transformers', desc: 'Offline execution using small model weights, keeping all details private inside your workspace.' },
]

export default function AboutPage() {
  const { theme, toggleTheme } = useTheme()
  const containerRef = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.about-hero-anim', { y: 24, opacity: 0, duration: 0.65, stagger: 0.12, ease: 'power3.out' })
      gsap.from('.value-card', {
        scrollTrigger: { trigger: '.values-grid', start: 'top 85%' },
        y: 28, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out',
      })
      gsap.from('.team-card', {
        scrollTrigger: { trigger: '.team-section', start: 'top 85%' },
        scale: 0.97, opacity: 0, duration: 0.5, stagger: 0.15, ease: 'power2.out',
      })
      gsap.from('.tech-block', {
        scrollTrigger: { trigger: '.tech-section', start: 'top 80%' },
        x: -20, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out',
      })
    }, containerRef)
    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={containerRef}
      style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--fg-primary)', overflowX: 'hidden' }}
    >
      {/* Ambient bg removed for simplified, distraction-free marketing pages */}

      {/* ── Sticky Header ──────────────────────── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'var(--bg-overlay)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid var(--border-base)',
        transition: 'all 0.3s ease',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <RouterLink to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
            <div style={{ width: '26px', height: '26px', borderRadius: '6px', background: 'var(--fg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Brain size={14} color="var(--bg-base)" />
            </div>
            <div>
              <p style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--fg-primary)', lineHeight: 1, letterSpacing: '-0.02em' }}>
                Codebase <span style={{ color: 'var(--brand-primary)' }}>Memory</span>
              </p>
            </div>
          </RouterLink>

          <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            {[['/', 'Home'], ['#mission', 'Mission'], ['#values', 'Values'], ['#team', 'Team'], ['#architecture', 'Arch']].map(([href, label]) => (
              href.startsWith('/') ? (
                <RouterLink key={href} to={href} style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--fg-secondary)', textDecoration: 'none', transition: 'color 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg-primary)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-secondary)')}
                >{label}</RouterLink>
              ) : (
                <a key={href} href={href} style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--fg-secondary)', textDecoration: 'none', transition: 'color 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg-primary)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-secondary)')}
                >{label}</a>
              )
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button onClick={toggleTheme} aria-label="Toggle theme" style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid var(--border-base)', background: 'var(--bg-surface)', color: 'var(--fg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s ease' }}>
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
            </button>
            <RouterLink to="/app" className="btn-primary" style={{ padding: '0.35rem 0.875rem', borderRadius: '6px', fontSize: '0.75rem' }}>
              Launch App
            </RouterLink>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════
          HERO / MISSION
      ══════════════════════════════════════════ */}
      <section id="mission" style={{ position: 'relative', zIndex: 1, padding: '5rem 1.5rem 4rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '720px', margin: '0 auto' }}>
          <div className="about-hero-anim" style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
            padding: '0.25rem 0.75rem', marginBottom: '1.5rem',
            background: 'var(--bg-surface-3)', border: '1px solid var(--border-base)',
            borderRadius: '9999px',
          }}>
            <Sparkles size={11} style={{ color: 'var(--brand-primary)' }} />
            <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--fg-secondary)' }}>Development Context Core</span>
          </div>

          <h1 className="about-hero-anim" style={{
            fontSize: 'clamp(2rem, 4.5vw, 3rem)', fontWeight: 800,
            letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: '1.25rem',
          }}>
            Preserving architecture details for codebase health.
          </h1>

          <p className="about-hero-anim" style={{ fontSize: '0.95rem', color: 'var(--fg-muted)', lineHeight: 1.7, maxWidth: '580px', margin: '0 auto' }}>
            Codebase Memory was built to solve the contextual disconnect between developer intents and local AI assistants. Log ADRs, maintain structural rules, and query verified facts.
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          VALUES
      ══════════════════════════════════════════ */}
      <section id="values" style={{ position: 'relative', zIndex: 1, padding: '4rem 1.5rem', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-base)', borderBottom: '1px solid var(--border-base)' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.75rem' }}>Pillars</p>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em' }}>
              Our guiding principles
            </h2>
          </div>
          <div className="values-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {VALUES.map(({ icon: Icon, title, description, color }) => (
              <div key={title} className="value-card premium-card" style={{ padding: '1.25rem', border: '1px solid var(--border-base)', borderRadius: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={18} style={{ color }} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--fg-primary)' }}>{title}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--fg-muted)', lineHeight: 1.6 }}>{description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ARCHITECTURE ── */}
      <section id="architecture" className="tech-section" style={{ position: 'relative', zIndex: 1, padding: '4rem 1.5rem' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '4rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '280px' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.75rem' }}>System Specs</p>
            <h2 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '1rem' }}>
              Cohesive data flows
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', lineHeight: 1.65, marginBottom: '1.5rem' }}>
              Speed and security by design. Our dual-sync architecture keeps transactional logs safe in SQLite while indexing vectors concurrently.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {TECH_SPECS.map(({ title, desc }) => (
                <div key={title} className="tech-block" style={{ display: 'flex', gap: '0.75rem' }}>
                  <CheckCircle2 size={15} style={{ color: 'var(--brand-primary)', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--fg-primary)', marginBottom: '2px' }}>{title}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', lineHeight: 1.5 }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, minWidth: '280px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {[
              { icon: Database, label: 'Relational Store', desc: 'ACID transactional logs, indices, and categories in SQLite.', color: 'var(--brand-primary)' },
              { icon: Search, label: 'Vector Index', desc: 'Sub-millisecond cosine distance indexing in ChromaDB.', color: 'var(--brand-cyan)' },
              { icon: Code2, label: 'FastAPI Backend', desc: 'Async Python interface with type validation endpoints.', color: '#10b981' },
              { icon: Cpu, label: 'Local Quantization', desc: 'Sentence-transformers running fully offline.', color: '#9333ea' },
            ].map(({ icon: Icon, label, desc, color }) => (
              <div key={label} className="premium-card" style={{ padding: '1rem', border: '1px solid var(--border-base)', borderRadius: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '7px', background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <h4 style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--fg-primary)' }}>{label}</h4>
                <p style={{ fontSize: '0.72rem', color: 'var(--fg-muted)', lineHeight: 1.5 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TEAM ── */}
      <section id="team" className="team-section" style={{ position: 'relative', zIndex: 1, padding: '4rem 1.5rem', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-base)', borderBottom: '1px solid var(--border-base)' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <p style={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.75rem' }}>Team</p>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
              The builders
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)' }}>Building high-integrity tooling for software engineering teams.</p>
          </div>

          <div className="team-grid">
            {TEAM.map((member) => (
              <article key={member.name} className="team-card marketing">
                <div className="team-left">
                  <div className="team-avatar-wrap">
                    <img src={member.avatar} alt={member.name} className="team-avatar" />
                    <div className="team-badge"><Brain size={10} /></div>
                  </div>
                </div>

                <div className="team-right">
                  <h3 className="team-name">{member.name}</h3>
                  <p className="team-role">{member.role}</p>
                  <p className="team-bio">{member.bio}</p>
                  <div className="team-socials">
                    <a className="social-pill" href={member.github} aria-label={`${member.name} GitHub`}>GitHub</a>
                    <a className="social-pill" href={member.twitter} aria-label={`${member.name} Twitter`}>Twitter</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ position: 'relative', zIndex: 1, padding: '4rem 1.5rem' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 800, letterSpacing: '-0.02em' }}>
              What teams are saying
            </h2>
          </div>
          <TestimonialsCarousel centered />
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ position: 'relative', zIndex: 1, padding: '4rem 1.5rem', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-base)', textAlign: 'center' }}>
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '1rem' }}>
            Ready to integrate?
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', lineHeight: 1.6, maxWidth: '460px', margin: '0 auto 2rem' }}>
            Log your first architectural choice and query it naturally within your dev workflow.
          </p>
          <div style={{ display: 'flex', gap: '0.875rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <RouterLink to="/app" className="btn-primary" style={{ padding: '0.625rem 1.5rem', fontSize: '0.875rem', borderRadius: '8px', textDecoration: 'none' }}>
              Enter Platform <ArrowRight size={15} />
            </RouterLink>
            <RouterLink to="/" className="btn-secondary" style={{ padding: '0.625rem 1.5rem', fontSize: '0.875rem', borderRadius: '8px', textDecoration: 'none' }}>
              Back Home
            </RouterLink>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ position: 'relative', zIndex: 1, borderTop: '1px solid var(--border-base)', background: 'var(--bg-surface)', padding: '2rem 1.5rem' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: 'var(--fg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Brain size={12} color="var(--bg-base)" />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--fg-secondary)' }}>Codebase Memory</span>
          </div>
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            {[['/','Home'],['/app','Dashboard']].map(([href, label]) => (
              <RouterLink key={href} to={href} style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', textDecoration: 'none', fontWeight: 500, transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--brand-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-subtle)')}
              >{label}</RouterLink>
            ))}
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--fg-subtle)' }}>© {new Date().getFullYear()} Codebase Memory. MIT License.</p>
        </div>
      </footer>
    </div>
  )
}
