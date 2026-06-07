import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Sparkles } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import CategoryBadge from '@/components/CategoryBadge'
import { type SearchResult, CATEGORIES } from '@/types'
import { memoryApi } from '@/services/api'
import { formatDate } from '@/lib/utils'

const EXAMPLE_QUERIES = [
  'Why are we using PostgreSQL?',
  'How does authentication work?',
  'What deployment strategy did we choose?',
  'Why did we pick React over Vue?',
]

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSearch = async (q?: string) => {
    const finalQuery = q ?? query
    if (!finalQuery.trim()) return
    setQuery(finalQuery)
    setLoading(true)
    setSearched(true)
    try {
      const res = await memoryApi.search(finalQuery, 8, category || undefined)
      setResults(res.results)
    } finally {
      setLoading(false)
    }
  }

  const relevanceBadge = (rel: string) => {
    const map: Record<string, string> = {
      high: 'bg-green-50 text-green-800 dark:bg-green-900 dark:text-green-200',
      medium: 'bg-yellow-50 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      low: 'bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    }
    return map[rel] ?? map.low
  }

  const highlight = (text: string, q: string) => {
    if (!q) return text
    try {
      const terms = q.split(/\s+/).filter(Boolean).slice(0, 6)
      const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'ig')
      return text.replace(re, (m) => `**${m}**`)
    } catch {
      return text
    }
  }

  return (
    <div className="p-8 space-y-6 full-bleed">
      <div className="search-hero">
        <h1 className="heading-md gradient-text">Semantic Search</h1>
        <p className="text-sm">Ask questions in plain English — we'll find the most relevant decisions.</p>
        <div className="search-bar">
          <div style={{ position: 'relative', flex: 1 }}>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              placeholder="Why did we choose PostgreSQL?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="search-input"
            />
          </div>

          <div className="search-select" style={{ minWidth: 220 }}>
            <Select
              value={category || 'all'}
              onValueChange={(v) => setCategory(v === 'all' ? '' : v)}
            >
              <SelectTrigger className="w-full h-12 rounded-lg">
                <SelectValue placeholder="Any category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any category</SelectItem>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button onClick={() => handleSearch()} disabled={loading} className="search-button btn-primary">
            <Search className="h-5 w-5" />
          </Button>
        </div>

        {!searched && (
          <div className="search-try">
            <p style={{ margin: 0 }} className="text-xs text-gray-400 flex items-center gap-2"><Sparkles className="h-3 w-3" /> Try asking:</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {EXAMPLE_QUERIES.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSearch(q)}
                  className="example-chip"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      )}

      {/* Results */}
      {!loading && searched && (
        <>
          <p className="text-sm text-gray-500">
            {results.length === 0
              ? 'No matching decisions found.'
              : `${results.length} result${results.length !== 1 ? 's' : ''} for "${query}"`}
          </p>

          <div className="space-y-4">
            {results.map(({ decision, score, relevance }) => {
              const initials = ((decision.author ?? '')
                .split(' ')
                .map((p) => p?.[0] ?? '')
                .join('')
                .slice(0, 2) || decision.title.slice(0, 2)).toUpperCase()

              return (
                <Card key={decision.id} className="result-card interactive-hover">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="avatar" title={decision.author ?? ''}>{initials}</div>
                        <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <CategoryBadge category={decision.category} />
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${relevanceBadge(relevance)}`}
                        >
                          {relevance} match
                        </span>
                        <span className="text-xs text-gray-400">
                          {Math.round(score * 100)}% similar
                        </span>
                      </div>
                      <Link to={`/decisions/${decision.id}`} className="result-title mb-1">{decision.title}</Link>
                      <p className="result-excerpt line-clamp-3" dangerouslySetInnerHTML={{ __html: highlight(decision.decision, query).replace(/\*\*(.*?)\*\*/g, '<mark>$1</mark>') }} />
                      {decision.reason && (
                        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-500 line-clamp-2">
                          <span className="font-medium">Reason:</span> {decision.reason}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-xs text-gray-400 text-right">
                      <div>{formatDate(decision.created_at)}</div>
                      <div style={{ marginTop: 6 }}>{decision.author ?? ''}</div>
                        </div>
                      </div>
                      <div className="shrink-0 text-xs text-gray-400 text-right">
                        <div>{formatDate(decision.created_at)}</div>
                        <div style={{ marginTop: 6 }}>{decision.author ?? ''}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
