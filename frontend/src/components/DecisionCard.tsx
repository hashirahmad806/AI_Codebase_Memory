import { Link } from 'react-router-dom'
import { Calendar, User, Tag, ArrowRight, Trash2 } from 'lucide-react'
import CategoryBadge from '@/components/CategoryBadge'
import { type Decision } from '@/types'
import { formatDate, truncate } from '@/lib/utils'

interface DecisionCardProps {
  decision: Decision
  onDelete?: (id: string) => void
}

export default function DecisionCard({ decision, onDelete }: DecisionCardProps) {
  return (
    <div className="decision-card premium-card">
      {/* Accent bar */}
      <div className="accent-bar" />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
        <div className="decision-body">
          {/* Header badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
            <CategoryBadge category={decision.category} />
            {decision.source !== 'manual' && (
              <span style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '2px 8px', borderRadius: '4px',
                background: 'var(--bg-surface-2)',
                border: '1px solid var(--border-base)',
                fontSize: '0.68rem', fontWeight: 600, color: 'var(--fg-subtle)',
                fontFamily: 'JetBrains Mono,monospace',
              }}>
                {decision.source}
              </span>
            )}
          </div>

          {/* Title */}
          <Link to={`/decisions/${decision.id}`} className="decision-title">{decision.title}</Link>

          {/* Decision excerpt */}
          <p className="decision-excerpt">{truncate(decision.decision, 160)}</p>

          {/* Meta row */}
          <div className="decision-meta">
            <span className="meta-item"><Calendar size={11} /> {formatDate(decision.created_at)}</span>
            {decision.author && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: 'var(--fg-subtle)', fontWeight: 500 }}>
                <User size={11} /> {decision.author}
              </span>
            )}
            {decision.tags.length > 0 && (
              <div className="tags-row">
                <Tag size={11} className="tag-icon" />
                {decision.tags.slice(0, 3).map(t => (
                  <span key={t} className="tag-pill">{t}</span>
                ))}
                {decision.tags.length > 3 && (
                  <span className="tag-more">+{decision.tags.length - 3}</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="card-actions">
          <Link
            to={`/decisions/${decision.id}`}
            className="btn small outline"
          >
            View <ArrowRight size={11} />
          </Link>
          {onDelete && (
            <button onClick={() => onDelete(decision.id)} className="btn small danger">
              <Trash2 size={11} /> Delete
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
