import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Brain, TrendingUp, Calendar, Tag, Plus, ArrowRight, Layers, Clock,
} from 'lucide-react'
import CategoryBadge from '@/components/CategoryBadge'
import { type DashboardData } from '@/types'
import { memoryApi } from '@/services/api'
import { formatDate } from '@/lib/utils'
import gsap from 'gsap'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'

const CHART_COLORS = [
  '#6366f1','#06b6d4','#f59e0b','#10b981',
  '#ef4444','#9333ea','#f97316','#84cc16',
]

const CUSTOM_TOOLTIP_STYLE = {
  background: 'var(--bg-surface)',
  border: '1px solid var(--border-base)',
  borderRadius: '10px',
  boxShadow: 'var(--shadow-md)',
  padding: '0.5rem 0.875rem',
  fontSize: '0.8rem',
  color: 'var(--fg-secondary)',
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    memoryApi.dashboard().then(setData).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!data || !containerRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.stat-card', {
        y: 24, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out',
      })
      gsap.from('.chart-card', {
        y: 20, opacity: 0, duration: 0.55, stagger: 0.1, ease: 'power2.out', delay: 0.3,
      })
      gsap.from('.recent-row', {
        x: -12, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out', delay: 0.45,
      })
    }, containerRef)
    return () => ctx.revert()
  }, [data])

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '400px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '50%',
            border: '3px solid var(--border-base)',
            borderTopColor: 'var(--brand-primary)',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 1rem',
          }} />
          <p style={{ fontSize: '0.8rem', color: 'var(--fg-muted)' }}>Loading dashboard…</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  if (!data) return null

  const statCards = [
    {
      icon: Brain, label: 'Total Decisions', value: data.total_decisions,
      iconClass: 'icon-gradient-indigo', color: 'var(--brand-primary)',
    },
    {
      icon: Layers, label: 'Categories', value: data.categories.length,
      iconClass: 'icon-gradient-purple', color: '#9333ea',
    },
    {
      icon: TrendingUp, label: 'This Week', value: data.decisions_this_week,
      iconClass: 'icon-gradient-emerald', color: '#059669',
    },
    {
      icon: Calendar, label: 'This Month', value: data.decisions_this_month,
      iconClass: 'icon-gradient-amber', color: '#d97706',
    },
  ]

  return (
    <div ref={containerRef} className="full-bleed" style={{ padding: '2rem 0 3rem' }}>
      {/* ── Header ───────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--fg-primary)', marginBottom: '0.25rem' }}>
            Dashboard
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)' }}>
            Your project memory at a glance
          </p>
        </div>
        <Link
          to="/decisions/new"
          className="btn-primary"
          style={{ padding: '0.625rem 1.125rem', fontSize: '0.85rem', borderRadius: '10px', textDecoration: 'none' }}
        >
          <Plus size={15} /> Add Decision
        </Link>
      </div>

      {/* ── Stat Cards ───────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {statCards.map(({ icon: Icon, label, value, iconClass, color }) => (
          <div key={label} className={`stat-card premium-card interactive-hover`} style={{ padding: '1.25rem 1.375rem', display: 'flex', alignItems: 'center', gap: '1rem', minHeight: 104 }}>
            <div className={iconClass} style={{ width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={19} />
            </div>
            <div>
              <p style={{ fontSize: '1.6rem', fontWeight: 900, letterSpacing: '-0.02em', color, lineHeight: 1 }}>
                {value.toLocaleString()}
              </p>
              <p style={{ fontSize: '0.72rem', color: 'var(--fg-muted)', fontWeight: 600, marginTop: '3px' }}>
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts Row ───────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
        {/* Category chart */}
        <div className="chart-card premium-card" style={{ padding: '1.375rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div className="icon-gradient-indigo" style={{ width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Layers size={13} />
            </div>
            <h2 style={{ fontSize: '0.9rem', fontWeight: 800, letterSpacing: '-0.01em', color: 'var(--fg-primary)' }}>
              Decisions by Category
            </h2>
          </div>
          {data.categories.length === 0 ? (
            <EmptyState message="No decisions yet" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.categories} margin={{ top: 0, right: 0, left: -24, bottom: 0 }}>
                <XAxis dataKey="category" tick={{ fontSize: 10, fill: 'var(--fg-muted)', fontFamily: 'Inter,sans-serif' }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--fg-muted)', fontFamily: 'Inter,sans-serif' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={CUSTOM_TOOLTIP_STYLE} cursor={{ fill: 'var(--bg-surface-2)', radius: 4 }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {data.categories.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} opacity={0.9} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top Tags */}
        <div className="chart-card premium-card" style={{ padding: '1.375rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div className="icon-gradient-cyan" style={{ width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tag size={13} />
            </div>
            <h2 style={{ fontSize: '0.9rem', fontWeight: 800, letterSpacing: '-0.01em', color: 'var(--fg-primary)' }}>
              Top Tags
            </h2>
          </div>
          {data.top_tags.length === 0 ? (
            <EmptyState message="No tags yet" />
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {data.top_tags.map(({ tag, count }, i) => (
                <Link
                  key={tag}
                  to={`/decisions?tag=${tag}`}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                    padding: '0.375rem 0.75rem',
                    borderRadius: '9999px',
                    background: `${CHART_COLORS[i % CHART_COLORS.length]}12`,
                    border: `1px solid ${CHART_COLORS[i % CHART_COLORS.length]}30`,
                    color: CHART_COLORS[i % CHART_COLORS.length],
                    fontSize: '0.75rem', fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Tag size={10} />
                  {tag}
                  <span style={{ opacity: 0.7, fontSize: '0.7rem' }}>({count})</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Decisions ─────────────────────── */}
      <div className="chart-card premium-card" style={{ padding: '1.375rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div className="icon-gradient-emerald" style={{ width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={13} />
            </div>
            <h2 style={{ fontSize: '0.9rem', fontWeight: 800, letterSpacing: '-0.01em', color: 'var(--fg-primary)' }}>
              Recent Decisions
            </h2>
          </div>
          <Link
            to="/decisions"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
              fontSize: '0.78rem', fontWeight: 600,
              color: 'var(--brand-primary)', textDecoration: 'none',
              transition: 'opacity 0.15s',
            }}
          >
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {data.recent_decisions.length === 0 ? (
          <EmptyState message="No decisions yet. Add your first one!" />
        ) : (
          <div>
            {data.recent_decisions.map((d, i) => (
              <Link key={d.id} to={`/decisions/${d.id}`} className="recent-row result-card interactive-hover" style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.75rem 0.5rem', borderBottom: i < data.recent_decisions.length - 1 ? '1px solid var(--border-base)' : 'none', textDecoration: 'none', color: 'inherit' }}>
                <div className="avatar avatar-muted" style={{ width: 36, height: 36, fontSize: 12 }}>{(d.author ?? '').split(' ').map(p => p?.[0] ?? '').join('').slice(0,2).toUpperCase() || d.title.slice(0,2).toUpperCase()}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--fg-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--fg-muted)', marginTop: 4 }}>{d.decision ? d.decision.slice(0, 120) + (d.decision.length > 120 ? '…' : '') : ''}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--fg-subtle)' }}>{formatDate(d.created_at)}</div>
                  <ArrowRight size={13} style={{ color: 'var(--fg-subtle)', marginTop: 6 }} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div style={{ padding: '2.5rem 1rem', textAlign: 'center' }}>
      <div style={{
        width: '40px', height: '40px', borderRadius: '12px',
        background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 0.75rem',
      }}>
        <Brain size={18} style={{ color: 'var(--fg-subtle)' }} />
      </div>
      <p style={{ fontSize: '0.8rem', color: 'var(--fg-subtle)', fontWeight: 500 }}>{message}</p>
    </div>
  )
}
