import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react'
import gsap from 'gsap'

interface Testimonial {
  id: number
  name: string
  role: string
  company: string
  content: string
  rating: number
  avatar: string
  company_logo?: string
  verified?: boolean
  case_study?: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Lead Architect',
    company: 'DevFlow Systems',
    content: 'Codebase Memory AI completely solved our context window issues. When onboarding new team members, they can just ask the Memory Chat why we made specific database choices in 2024 and get perfect, source-backed answers.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
    company_logo: 'https://dummyimage.com/80x24/6366f1/fff&text=DevFlow',
    verified: true,
    case_study: '#'
  },
  {
    id: 2,
    name: 'Marcus Brody',
    role: 'Principal Engineer',
    company: 'Stripe Integration Team',
    content: 'We used to document ADRs in random markdown files that got stale instantly. Now, our commits and PRs automatically sync decisions into SQLite & ChromaDB. It is a game-changer for engineering velocity.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
    company_logo: 'https://dummyimage.com/80x24/06b6d4/fff&text=Stripe',
    verified: true,
    case_study: '#'
  },
  {
    id: 3,
    name: 'Elena Rostova',
    role: 'VP of Engineering',
    company: 'CloudScale Corp',
    content: 'The ability to run local sentence-transformers embeddings offline ensures our proprietary codebase design decisions stay secure. The FastAPI backend is extremely snappy and integrates directly with our CI/CD pipelines.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80',
    company_logo: 'https://dummyimage.com/80x24/9333ea/fff&text=CloudScale',
    verified: false,
    case_study: '#'
  },
  {
    id: 4,
    name: 'David Kim',
    role: 'Technical Co-founder',
    company: 'Retool Custom Builders',
    content: 'Before Codebase Memory, AI assistants would suggest code that violated our architecture. With the semantic memory layer injected into our IDE prompts, suggestions are 100% aligned with our technology guidelines.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
    company_logo: 'https://dummyimage.com/80x24/f97316/fff&text=Retool',
    verified: true,
    case_study: '#'
  }
]

export default function TestimonialsCarousel({ centered = true }: { centered?: boolean }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const cardRef = useRef<HTMLDivElement>(null)
  const bgGradientRef = useRef<HTMLDivElement>(null)
  const autoplayTimer = useRef<ReturnType<typeof setInterval> | null>(null)

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % TESTIMONIALS.length)
  }

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
  }

  const handleSelect = (idx: number) => {
    if (idx === activeIdx) return
    setActiveIdx(idx)
  }

  // Auto-play cycling
  useEffect(() => {
    autoplayTimer.current = setInterval(() => {
      handleNext()
    }, 6000)

    return () => {
      if (autoplayTimer.current) {
        clearInterval(autoplayTimer.current)
      }
    }
  }, [activeIdx])

  // GSAP animation on index change
  useEffect(() => {
    if (cardRef.current) {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline()
        
        tl.to('.testimonial-content', { opacity: 0, y: -8, duration: 0.2, ease: 'power2.in' })
          .to('.testimonial-meta', { opacity: 0, x: -10, duration: 0.15, ease: 'power2.in' }, '-=0.15')
          .to('.testimonial-avatar', { scale: 0.85, opacity: 0, duration: 0.15, ease: 'power2.in' }, '-=0.2')
          
          .fromTo('.testimonial-content', 
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }
          )
          .fromTo('.testimonial-avatar', 
            { scale: 0.8, opacity: 0 }, 
            { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.5)' },
            '-=0.25'
          )
          .fromTo('.testimonial-meta',
            { opacity: 0, x: 15 },
            { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out' },
            '-=0.25'
          )

        gsap.to(bgGradientRef.current, {
          rotate: activeIdx * 90,
          duration: 0.6,
          ease: 'power2.out'
        })
      }, cardRef)

      return () => ctx.revert()
    }
  }, [activeIdx])

  // CSS entrance animation trigger for the whole card (complements GSAP)
  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    el.classList.remove('animate-in')
    // force reflow then add class to retrigger animation
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    el.offsetHeight
    el.classList.add('animate-in')
    const t = setTimeout(() => el.classList.remove('animate-in'), 800)
    return () => clearTimeout(t)
  }, [activeIdx])

  const current = TESTIMONIALS[activeIdx]

  return (
    <div className="relative mx-auto max-w-4xl px-4 py-4" ref={cardRef}>
      {/* Subtle Glow Background */}
      <div 
        ref={bgGradientRef}
        className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-tr from-blue-600/5 via-indigo-600/3 to-cyan-500/5 blur-xl transition-transform duration-1000 dark:from-blue-600/15 dark:via-indigo-600/10 dark:to-cyan-500/15" 
      />

      <div className={`relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-8 md:p-12 shadow-lg dark:border-slate-800 dark:bg-slate-900/60 backdrop-blur-xl dark:shadow-2xl testimonial-card ${centered ? 'marketing' : ''}`}>
        {/* Small quote watermark */}
        <Quote className="absolute right-6 top-6 h-14 w-14 text-slate-100 dark:text-white/6 pointer-events-none opacity-60" />

        <div className={`flex flex-col gap-6 ${centered ? 'items-center text-center' : 'md:flex-row md:items-center'}`}>
          {/* Avatar side */}
          <div className="flex justify-center md:block shrink-0">
            <div className="testimonial-avatar relative h-24 w-24 md:h-28 md:w-28 rounded-full overflow-hidden border-2 border-white shadow-sm" style={{ boxShadow: '0 6px 20px rgba(15,23,42,0.08)' }}>
              <img
                src={current.avatar}
                alt={current.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Text content side */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-amber-500" aria-hidden>
                  {[...Array(current.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                {!centered && (
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }} className="testimonial-controls">
                    <button onClick={handlePrev} aria-label="Previous" className="rounded-full p-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 dark:bg-white/5 dark:border-white/10 testimonial-nav-btn">
                      <ArrowLeft className="h-4 w-4 text-slate-600" />
                    </button>
                    <button onClick={handleNext} aria-label="Next" className="rounded-full p-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 dark:bg-white/5 dark:border-white/10 testimonial-nav-btn">
                      <ArrowRight className="h-4 w-4 text-slate-600" />
                    </button>
                  </div>
                )}
              </div>

              <p className="testimonial-content text-lg md:text-xl text-slate-800 dark:text-slate-200 font-semibold leading-relaxed" style={{ fontStyle: 'italic' }}>
                {current.content}
              </p>

              <div className="testimonial-meta flex items-center justify-between border-t border-slate-100 dark:border-white/5 pt-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-wide">{current.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{current.role} • {current.company}</p>
                </div>

                <div style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }} className="company-pill">
                        {current.company_logo && (
                          <img src={current.company_logo} alt={current.company + ' logo'} style={{ height: 20, objectFit: 'contain' }} />
                        )}
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--fg-primary)' }}>{current.company}</div>
                          <div style={{ fontSize: '0.675rem', color: current.verified ? 'var(--status-success)' : 'var(--fg-muted)' }}>{current.verified ? 'Verified' : 'Unverified'}</div>
                        </div>
                      </div>
                </div>
              </div>
            </div>
            {centered && (
              <div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'center' }} className="testimonial-controls">
                <button onClick={handlePrev} aria-label="Previous" className="rounded-full p-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 dark:bg-white/5 dark:border-white/10 testimonial-nav-btn">
                  <ArrowLeft className="h-4 w-4 text-slate-600" />
                </button>
                <button onClick={handleNext} aria-label="Next" className="rounded-full p-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 dark:bg-white/5 dark:border-white/10 testimonial-nav-btn">
                  <ArrowRight className="h-4 w-4 text-slate-600" />
                </button>
              </div>
            )}
        </div>
      </div>

      {/* Progress Dots */}
      <div className="mt-6 flex justify-center gap-2">
        {TESTIMONIALS.map((t, idx) => (
          <button
            key={t.id}
            onClick={() => handleSelect(idx)}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              idx === activeIdx 
                ? 'w-8 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-500' 
                : 'w-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-500'
            }`}
            aria-label={`Go to testimonial ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
