import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Edit, Trash2, Calendar, User, Tag, Cpu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import CategoryBadge from '@/components/CategoryBadge'
import DecisionForm from '@/components/DecisionForm'
import { type Decision } from '@/types'
import { decisionsApi } from '@/services/api'
import { formatDate, formatRelativeDate } from '@/lib/utils'

export default function DecisionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [decision, setDecision] = useState<Decision | null>(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    decisionsApi
      .get(id)
      .then(setDecision)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    if (!decision || !confirm('Delete this decision? This cannot be undone.')) return
    await decisionsApi.delete(decision.id)
    navigate('/decisions')
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    )
  }

  if (notFound || !decision) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500 mb-4">Decision not found.</p>
        <Link to="/decisions" className="text-blue-600 hover:underline">
          Back to decisions
        </Link>
      </div>
    )
  }

  if (editing) {
    return (
      <div className="p-8 space-y-6">
        <button
          onClick={() => setEditing(false)}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Cancel editing
        </button>
        <DecisionForm
          initial={decision}
          onSave={(d) => {
            setDecision(d)
            setEditing(false)
          }}
        />
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6 full-bleed">
      {/* Back */}
      <Link
        to="/decisions"
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
      >
        <ArrowLeft className="h-4 w-4" />
        All decisions
      </Link>

      {/* Header card */}
      <Card className="premium-card">
        <CardHeader className="pb-4 detail-header">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="avatar avatar-muted" aria-hidden>{(decision.author ?? '').split(' ').map(p => p?.[0] ?? '').join('').slice(0,2).toUpperCase() || decision.title.slice(0,2).toUpperCase()}</div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <CategoryBadge category={decision.category} />
                  {decision.source !== 'manual' && (
                    <span className="text-xs text-gray-400 rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">
                      {decision.source}
                    </span>
                  )}
                </div>
                <CardTitle className="result-title">{decision.title}</CardTitle>
                <div className="text-xs text-gray-400 mt-1">{formatDate(decision.created_at)} — {decision.author ?? 'Unknown'}</div>
              </div>
            </div>

            <div className="flex gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="interactive-hover">
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete} className="interactive-hover">
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </div>
          </div>

          {/* Tags */}
          {decision.tags.length > 0 && (
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              {decision.tags.map((t) => (
                <Link key={t} to={`/decisions?tag=${t}`} className="tag-chip">
                  {t}
                </Link>
              ))}
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-5">
          <Section icon={<Cpu className="h-4 w-4" />} title="Decision">
            {decision.decision}
          </Section>

          {decision.reason && (
            <Section title="Reason">{decision.reason}</Section>
          )}

          {decision.alternatives && (
            <Section title="Alternatives Considered">
              {decision.alternatives}
            </Section>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function Section({
  title,
  icon,
  children,
}: {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div>
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
        {icon}
        {title}
      </h3>
      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
        {children}
      </p>
    </div>
  )
}
