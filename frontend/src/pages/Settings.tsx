import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, Database, Brain, Key, Cpu, Settings as SettingsIcon, Copy, Check, Zap, Shield } from 'lucide-react'
import { type HealthData } from '@/types'
import { memoryApi } from '@/services/api'

const CURL_EXAMPLE = `curl -X POST http://localhost:8000/api/extract-memory \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "We decided to use PostgreSQL because it supports ACID...",
    "author": "Your Name"
  }'`

const CONFIG_ITEMS = [
  { name: 'OPENAI_API_KEY', description: 'Required for AI chat and auto memory extraction. Get one at platform.openai.com.', icon: Key, color: '#9333ea' },
  { name: 'EMBEDDING_BACKEND', description: '"local" uses sentence-transformers (free, offline). "openai" uses text-embedding-3-small (cloud).', icon: Cpu, color: '#0891b2' },
  { name: 'OPENAI_MODEL', description: 'Model for chat. Default: "gpt-4o-mini". Use "gpt-4o" for higher quality responses.', icon: Zap, color: '#d97706' },
  { name: 'SEARCH_TOP_K', description: 'Max memories retrieved per search query. Default: 5.', icon: Database, color: '#059669' },
  { name: 'DATABASE_URL', description: 'SQLite connection string. Default stores in ./data/codebase_memory.db', icon: Shield, color: '#6366f1' },
  { name: 'CHROMA_PERSIST_DIR', description: 'Directory where ChromaDB stores vector embeddings. Default: ./data/chroma', icon: Brain, color: '#ef4444' },
]

export default function Settings() {
  const [health, setHealth] = useState<HealthData | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    memoryApi.health().then(setHealth).finally(() => setLoading(false))
  }, [])

  const copyToClipboard = () => {
    navigator.clipboard.writeText(CURL_EXAMPLE)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-8 space-y-6 full-bleed">
      {/* ── Header ───────────────────────────────── */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.375rem' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <SettingsIcon size={16} style={{ color: 'var(--brand-primary)' }} />
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--fg-primary)' }}>
            Settings
          </h1>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', marginLeft: '3rem' }}>
          System status and backend configuration
        </p>
      </div>

      {/* ── System Status ────────────────────────── */}
      <div className="premium-card" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-base)' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: loading ? '#f59e0b' : health ? '#10b981' : '#ef4444', boxShadow: loading ? '0 0 8px rgba(245,158,11,0.6)' : health ? '0 0 8px rgba(16,185,129,0.6)' : '0 0 8px rgba(239,68,68,0.6)' }} />
          <h2 style={{ fontSize: '0.95rem', fontWeight: 800, letterSpacing: '-0.01em', color: 'var(--fg-primary)' }}>
            System Status
          </h2>
          <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--fg-subtle)', fontWeight: 600 }}>
            Backend Configuration
          </span>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: '3px solid var(--border-base)', borderTopColor: 'var(--brand-primary)', animation: 'spin 0.8s linear infinite' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : health ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            <StatusRow icon={<Database size={14} />} label="API Status" value={health.status} ok={health.status === 'ok'} />
            <StatusRow icon={<Cpu size={14} />} label="Embedding Backend" value={health.embedding_backend} ok={true} />
            <StatusRow icon={<Key size={14} />} label="OpenAI API Key" value={health.openai_configured ? 'Configured' : 'Not configured'} ok={health.openai_configured} />
            <StatusRow icon={<Brain size={14} />} label="Vector Store" value={`${health.vector_store_count} embeddings`} ok={true} last />
          </div>
        ) : (
          <div style={{ padding: '1rem', borderRadius: '8px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <p style={{ fontSize: '0.85rem', color: '#ef4444', fontWeight: 600 }}>Failed to load system status. Is the backend running?</p>
          </div>
        )}
      </div>

      {/* ── Configuration ────────────────────────── */}
      <div className="premium-card" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
        <div style={{ marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-base)' }}>
          <h2 style={{ fontSize: '0.95rem', fontWeight: 800, letterSpacing: '-0.01em', color: 'var(--fg-primary)', marginBottom: '0.25rem' }}>
            Configuration
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--fg-muted)' }}>
            Set these in your backend{' '}
            <code style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono,monospace', background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)', borderRadius: '4px', padding: '1px 5px', color: 'var(--brand-primary)' }}>
              .env
            </code>{' '}
            file
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {CONFIG_ITEMS.map(({ name, description, icon: Icon, color }) => (
            <div key={name} style={{ display: 'flex', gap: '0.875rem', padding: '0.875rem', borderRadius: '10px', background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                background: `${color}12`, border: `1px solid ${color}25`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={14} style={{ color }} />
              </div>
              <div>
                <code style={{ fontSize: '0.8rem', fontFamily: 'JetBrains Mono,monospace', fontWeight: 700, color: 'var(--brand-primary)' }}>
                  {name}
                </code>
                <p style={{ fontSize: '0.78rem', color: 'var(--fg-muted)', marginTop: '3px', lineHeight: 1.55 }}>
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Auto Memory Extraction ───────────────── */}
      <div className="premium-card" style={{ padding: '1.5rem' }}>
        <div style={{ marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-base)' }}>
          <h2 style={{ fontSize: '0.95rem', fontWeight: 800, letterSpacing: '-0.01em', color: 'var(--fg-primary)', marginBottom: '0.25rem' }}>
            Auto Memory Extraction
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--fg-muted)' }}>
            POST text to{' '}
            <code style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono,monospace', background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)', borderRadius: '4px', padding: '1px 5px', color: 'var(--brand-cyan)' }}>
              /api/extract-memory
            </code>{' '}
            and the AI will parse decisions automatically.
          </p>
        </div>

        <div style={{ position: 'relative' }}>
          <pre style={{
            background: '#09090b', color: '#c9d1d9',
            borderRadius: '12px', padding: '1.25rem',
            fontSize: '0.775rem', fontFamily: 'JetBrains Mono,monospace',
            lineHeight: 1.7, overflowX: 'auto', margin: 0,
            border: '1px solid var(--border-strong)',
          }}>
            {CURL_EXAMPLE}
          </pre>
          <button
            onClick={copyToClipboard}
            style={{
              position: 'absolute', top: '0.75rem', right: '0.75rem',
              display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
              padding: '0.35rem 0.625rem', borderRadius: '7px',
              background: copied ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.08)',
              border: `1px solid ${copied ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.1)'}`,
              color: copied ? '#10b981' : '#8b9dc0',
              fontSize: '0.7rem', fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.2s ease',
            }}
          >
            {copied ? <><Check size={11} /> Copied!</> : <><Copy size={11} /> Copy</>}
          </button>
        </div>
      </div>
    </div>
  )
}

function StatusRow({
  icon, label, value, ok, last = false
}: {
  icon: React.ReactNode; label: string; value: string; ok: boolean; last?: boolean
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0.75rem 0.5rem',
      borderBottom: last ? 'none' : '1px solid var(--border-base)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', color: 'var(--fg-muted)', fontSize: '0.85rem' }}>
        {icon} {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, fontFamily: 'JetBrains Mono,monospace', color: 'var(--fg-secondary)' }}>
          {value}
        </span>
        {ok
          ? <CheckCircle size={15} style={{ color: '#10b981' }} />
          : <XCircle size={15} style={{ color: '#ef4444' }} />
        }
      </div>
    </div>
  )
}
