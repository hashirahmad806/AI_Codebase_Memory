const CATEGORY_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  Architecture:   { bg: 'rgba(99,102,241,0.1)',  color: '#6366f1', border: 'rgba(99,102,241,0.25)' },
  Security:       { bg: 'rgba(239,68,68,0.1)',   color: '#ef4444', border: 'rgba(239,68,68,0.25)' },
  Performance:    { bg: 'rgba(245,158,11,0.1)',  color: '#d97706', border: 'rgba(245,158,11,0.25)' },
  Infrastructure: { bg: 'rgba(16,185,129,0.1)',  color: '#059669', border: 'rgba(16,185,129,0.25)' },
  API:            { bg: 'rgba(6,182,212,0.1)',   color: '#0891b2', border: 'rgba(6,182,212,0.25)' },
  Database:       { bg: 'rgba(168,85,247,0.1)',  color: '#9333ea', border: 'rgba(168,85,247,0.25)' },
  Frontend:       { bg: 'rgba(249,115,22,0.1)',  color: '#ea580c', border: 'rgba(249,115,22,0.25)' },
  Testing:        { bg: 'rgba(132,204,22,0.1)',  color: '#65a30d', border: 'rgba(132,204,22,0.25)' },
}

const DEFAULT_STYLE = { bg: 'rgba(100,116,139,0.1)', color: '#475569', border: 'rgba(100,116,139,0.25)' }

export default function CategoryBadge({ category }: { category: string }) {
  const style = CATEGORY_STYLES[category] ?? DEFAULT_STYLE
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 8px',
      borderRadius: '5px',
      background: style.bg,
      border: `1px solid ${style.border}`,
      color: style.color,
      fontSize: '0.68rem',
      fontWeight: 700,
      letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
      transition: 'all 0.15s ease',
    }}>
      {category}
    </span>
  )
}
