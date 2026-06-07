import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CATEGORIES, type Decision, type DecisionCreate } from '@/types'
import { decisionsApi } from '@/services/api'

interface DecisionFormProps {
  initial?: Decision
  onSave?: (d: Decision) => void
}

export default function DecisionForm({ initial, onSave }: DecisionFormProps) {
  const navigate = useNavigate()
  const isEdit = !!initial

  const [form, setForm] = useState<DecisionCreate>({
    title: initial?.title ?? '',
    category: initial?.category ?? 'Architecture',
    decision: initial?.decision ?? '',
    reason: initial?.reason ?? '',
    alternatives: initial?.alternatives ?? '',
    tags: initial?.tags ?? [],
    author: initial?.author ?? '',
  })
  const [tagInput, setTagInput] = useState(initial?.tags?.join(', ') ?? '')
  const [tags, setTags] = useState<string[]>(initial?.tags ?? [])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaving(true)

    try {
      const payload: DecisionCreate = {
        ...form,
        tags: tags,
      }

      let saved: Decision
      if (isEdit && initial) {
        saved = await decisionsApi.update(initial.id, payload)
      } else {
        saved = await decisionsApi.create(payload)
      }

      onSave?.(saved)
      navigate(`/decisions/${saved.id}`)
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? 'Failed to save decision')
    } finally {
      setSaving(false)
    }
  }

  const set = (key: keyof DecisionCreate) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const addTag = (raw: string) => {
    const t = raw.trim().toLowerCase()
    if (!t) return
    setTags((prev) => (prev.includes(t) ? prev : [...prev, t]))
    setTagInput('')
  }

  const removeTag = (t: string) => setTags((prev) => prev.filter((x) => x !== t))

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>{isEdit ? 'Edit Decision' : 'New Decision'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              required
              placeholder="e.g. Use PostgreSQL for the main database"
              value={form.title}
              onChange={set('title')}
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label htmlFor="category">Category *</Label>
            <Select
              value={form.category}
              onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
            >
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Decision */}
          <div className="space-y-1.5">
            <Label htmlFor="decision">Decision *</Label>
            <Textarea
              id="decision"
              required
              rows={3}
              placeholder="What was decided?"
              value={form.decision}
              onChange={set('decision')}
            />
          </div>

          {/* Reason */}
          <div className="space-y-1.5">
            <Label htmlFor="reason">Reason</Label>
            <Textarea
              id="reason"
              rows={2}
              placeholder="Why was this decision made?"
              value={form.reason ?? ''}
              onChange={set('reason')}
            />
          </div>

          {/* Alternatives */}
          <div className="space-y-1.5">
            <Label htmlFor="alternatives">Alternatives Considered</Label>
            <Textarea
              id="alternatives"
              rows={2}
              placeholder="What other options were evaluated?"
              value={form.alternatives ?? ''}
              onChange={set('alternatives')}
            />
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label htmlFor="tags">Tags</Label>
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: 8 }}>
                {tags.map((t) => (
                  <button key={t} type="button" onClick={() => removeTag(t)} className="tag-chip">
                    <span>{t}</span>
                    <span style={{ marginLeft: 8, opacity: 0.9 }}>✕</span>
                  </button>
                ))}
              </div>
              <Input
                id="tags"
                placeholder="Type a tag and press Enter"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTag(tagInput)
                  }
                }}
              />
              <p style={{ fontSize: 12, color: 'var(--fg-muted)', marginTop: 6 }}>Press Enter to add tags. Click a tag to remove it.</p>
            </div>
          </div>

          {/* Author */}
          <div className="space-y-1.5">
            <Label htmlFor="author">Author</Label>
            <Input
              id="author"
              placeholder="Your name or team"
              value={form.author ?? ''}
              onChange={set('author')}
            />
          </div>

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
              {error}
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 8 }}>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Update Decision' : 'Create Decision'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
