import { useEffect, useState, useCallback, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Search, Download, Upload, X, BookOpen, Filter } from 'lucide-react'
import DecisionCard from '@/components/DecisionCard'
import { type Decision, CATEGORIES } from '@/types'
import { decisionsApi } from '@/services/api'

const PAGE_SIZE = 20

export default function DecisionList() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [decisions, setDecisions] = useState<Decision[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)

  const search = searchParams.get('search') ?? ''
  const category = searchParams.get('category') ?? ''
  const tag = searchParams.get('tag') ?? ''
  const [searchInput, setSearchInput] = useState(search)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await decisionsApi.list({
        skip: page * PAGE_SIZE, limit: PAGE_SIZE,
        category: category || undefined,
        tag: tag || undefined,
        search: search || undefined,
      })
      setDecisions(res.decisions)
      setTotal(res.total)
    } finally {
      setLoading(false)
    }
  }, [page, category, tag, search])

  useEffect(() => { load() }, [load])

  // Staggered entrance animation for decision cards
  useEffect(() => {
    if (!containerRef.current) return
    const el = containerRef.current
    // animate when decisions load
    if (decisions.length === 0) return
    import('gsap').then(gs => {
      const ctx = (gs as any).context(() => {
        (gs as any).from(el.querySelectorAll('.decision-card'), { y: 18, opacity: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' })
      }, el)
      return () => ctx.revert()
    })
  }, [decisions])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setPage(0)
    setSearchParams(p => {
      const next = new URLSearchParams(p)
      if (searchInput) next.set('search', searchInput)
      else next.delete('search')
      return next
    })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this decision?')) return
    await decisionsApi.delete(id); load()
  }

  const handleExport = async () => {
    const data = await decisionsApi.export()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `codebase-memory-${new Date().toISOString().slice(0, 10)}.json`
    a.click(); URL.revokeObjectURL(url)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    const json = JSON.parse(await file.text())
    await decisionsApi.import(json.decisions ?? json)
    load(); e.target.value = ''
  }

  const clearFilter = (key: string) => {
    setPage(0)
    setSearchParams(p => { const n = new URLSearchParams(p); n.delete(key); return n })
    if (key === 'search') setSearchInput('')
  }

  const hasFilters = search || category || tag

  return (
    <div ref={containerRef} className="p-8 space-y-6 full-bleed">
      {/* ── Header ───────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.75rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--fg-primary)', marginBottom: '0.25rem' }}>
            Decisions
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)' }}>
            {total > 0 ? `${total} total decision${total !== 1 ? 's' : ''}` : 'Your architectural knowledge base'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
          {/* Import */}
          <label style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
            padding: '0.5rem 0.875rem', borderRadius: '9px',
            border: '1px solid var(--border-base)',
            background: 'var(--bg-surface)',
            color: 'var(--fg-muted)', fontSize: '0.8rem', fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.15s ease',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-2)'; e.currentTarget.style.color = 'var(--fg-primary)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.color = 'var(--fg-muted)' }}
          >
            <Upload size={14} /> Import
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          </label>
          <button
            onClick={handleExport}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
              padding: '0.5rem 0.875rem', borderRadius: '9px',
              border: '1px solid var(--border-base)',
              background: 'var(--bg-surface)',
              color: 'var(--fg-muted)', fontSize: '0.8rem', fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-2)'; e.currentTarget.style.color = 'var(--fg-primary)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.color = 'var(--fg-muted)' }}
          >
            <Download size={14} /> Export
          </button>
          <Link
            to="/decisions/new"
            className="btn-primary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '9px', textDecoration: 'none' }}
          >
            <Plus size={14} /> Add Decision
          </Link>
        </div>
      </div>

      {/* ── Filters ──────────────────────────────── */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: hasFilters ? '0.75rem' : '1.5rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.5rem', flex: 1, minWidth: '240px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-subtle)', pointerEvents: 'none' }} />
            <input
              placeholder="Search decisions…"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              className="field-input"
              style={{ paddingLeft: '2.25rem' }}
            />
          </div>
          <button type="submit" style={{
            padding: '0.5rem 0.75rem', borderRadius: '9px',
            border: '1px solid var(--border-base)',
            background: 'var(--bg-surface)',
            color: 'var(--fg-muted)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s ease',
          }}>
            <Filter size={15} />
          </button>
        </form>

        <select
          value={category || 'all'}
          onChange={e => {
            setPage(0)
            setSearchParams(p => {
              const n = new URLSearchParams(p)
              if (e.target.value === 'all') n.delete('category')
              else n.set('category', e.target.value)
              return n
            })
          }}
          className="field-input"
          style={{ width: '180px', cursor: 'pointer' }}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* ── Active Filter Chips ───────────────────── */}
      {hasFilters && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {search && (
            <FilterChip label={`Search: "${search}"`} onRemove={() => clearFilter('search')} />
          )}
          {category && (
            <FilterChip label={`Category: ${category}`} onRemove={() => clearFilter('category')} />
          )}
          {tag && (
            <FilterChip label={`Tag: ${tag}`} onRemove={() => clearFilter('tag')} />
          )}
        </div>
      )}

      {/* ── Decision List ────────────────────────── */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', border: '3px solid var(--border-base)', borderTopColor: 'var(--brand-primary)', animation: 'spin 0.8s linear infinite' }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : decisions.length === 0 ? (
        <div style={{ padding: '5rem 2rem', textAlign: 'center' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.25rem',
          }}>
            <BookOpen size={22} style={{ color: 'var(--fg-subtle)' }} />
          </div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--fg-primary)', marginBottom: '0.5rem', letterSpacing: '-0.01em' }}>
            No decisions found
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', marginBottom: '1.5rem' }}>
            {hasFilters ? 'Try clearing some filters' : 'Start recording your architectural decisions'}
          </p>
          <Link to="/decisions/new" className="btn-primary" style={{ textDecoration: 'none', borderRadius: '9px' }}>
            <Plus size={14} /> Add your first decision
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {decisions.map(d => (
            <DecisionCard key={d.id} decision={d} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* ── Pagination ───────────────────────────── */}
      {total > PAGE_SIZE && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.5rem', padding: '1rem 0', borderTop: '1px solid var(--border-base)' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--fg-muted)' }}>
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} of {total}
          </p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[['Previous', page === 0, () => setPage(p => p - 1)], ['Next', (page + 1) * PAGE_SIZE >= total, () => setPage(p => p + 1)]].map(([label, disabled, onClick]: any) => (
              <button
                key={label}
                disabled={disabled}
                onClick={onClick}
                style={{
                  padding: '0.5rem 1rem', borderRadius: '8px',
                  border: '1px solid var(--border-base)',
                  background: disabled ? 'var(--bg-surface-2)' : 'var(--bg-surface)',
                  color: disabled ? 'var(--fg-subtle)' : 'var(--fg-secondary)',
                  fontSize: '0.8rem', fontWeight: 600,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
      padding: '0.3rem 0.625rem 0.3rem 0.875rem',
      borderRadius: '9999px',
      background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
      color: 'var(--brand-primary)', fontSize: '0.75rem', fontWeight: 600,
    }}>
      {label}
      <button onClick={onRemove} style={{ display: 'flex', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: '1px', borderRadius: '50%', transition: 'opacity 0.15s' }}>
        <X size={11} />
      </button>
    </span>
  )
}
