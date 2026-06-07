import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import CategoryBadge from '@/components/CategoryBadge'
import { type TimelineData } from '@/types'
import { memoryApi } from '@/services/api'

export default function Timeline() {
  const [data, setData] = useState<TimelineData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    memoryApi.timeline().then(setData).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    )
  }

  const items = data?.items ?? []

  return (
    <div className="p-8 space-y-6 full-bleed">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Timeline</h1>
        <p className="text-sm text-gray-500 mt-1">
          {data?.total ?? 0} decisions in chronological order
        </p>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-400">No decisions recorded yet.</p>
          <Link to="/decisions/new" className="mt-2 inline-block text-sm text-blue-600 hover:underline">
            Add your first decision
          </Link>
        </div>
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute timeline-vertical-line top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-800" />

          <div className="space-y-8">
            {items.map(({ date, decisions }) => (
              <div key={date} className="flex gap-8">
                {/* Date label */}
                <div className="w-36 shrink-0 text-right timeline-date-col">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {formatTimelineDate(date)}
                  </span>
                  <div className="text-xs text-gray-400 mt-1">{new Date(date).toLocaleDateString()}</div>
                </div>

                {/* Dot */}
                <div className="relative flex shrink-0 items-start pt-1">
                  <div className="h-3 w-3 rounded-full border-2 border-blue-600 bg-white dark:bg-gray-950 z-10" />
                </div>

                {/* Decisions for this date */}
                <div className="flex-1 space-y-3 pb-4">
                  {decisions.map((d) => {
                    const initials = ((d.author ?? '')
                      .split(' ')
                      .map((p) => p?.[0] ?? '')
                      .join('')
                      .slice(0, 2) || d.title.slice(0, 2)).toUpperCase()

                    return (
                      <div key={d.id} className="result-card interactive-hover">
                        <div className="flex items-start gap-3">
                          <div className="avatar avatar-muted" title={d.author ?? ''}>{initials}</div>
                          <div className="flex-1 min-w-0">
                            <Link to={`/decisions/${d.id}`} className="result-title">{d.title}</Link>
                            <p className="result-excerpt mt-1 line-clamp-2">{d.decision}</p>
                            <div className="mt-2 flex items-center gap-3">
                              {d.author && <div className="timeline-time">by {d.author}</div>}
                              <div className="timeline-time">{new Date(d.created_at).toLocaleTimeString()}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function formatTimelineDate(dateStr: string): string {
  if (!dateStr || dateStr === 'unknown') return 'Unknown'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
