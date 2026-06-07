import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, BookOpen, Sparkles, Trash2, MessageSquare } from 'lucide-react'
import CategoryBadge from '@/components/CategoryBadge'
import { type ChatMessage, type Decision } from '@/types'
import { memoryApi } from '@/services/api'
import { formatDate } from '@/lib/utils'

const STARTER_QUESTIONS = [
  'Why are we using the current database?',
  'What authentication approach did we choose?',
  'Explain our deployment strategy.',
  'What was the main architectural decision?',
]

interface MessageEntry {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: Decision[]
  loading?: boolean
}

export default function ChatPage() {
  const [messages, setMessages] = useState<MessageEntry[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (text?: string) => {
    const question = text ?? input.trim()
    if (!question || sending) return
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    const userMsg: MessageEntry = { id: crypto.randomUUID(), role: 'user', content: question }
    const loadingMsg: MessageEntry = { id: crypto.randomUUID(), role: 'assistant', content: '', loading: true }

    setMessages(m => [...m, userMsg, loadingMsg])
    setSending(true)

    try {
      const history: ChatMessage[] = messages
        .filter(m => !m.loading)
        .map(m => ({ role: m.role, content: m.content }))
      const res = await memoryApi.chat(question, history)
      setMessages(m => m.map(msg =>
        msg.id === loadingMsg.id
          ? { ...msg, content: res.answer, sources: res.sources, loading: false }
          : msg
      ))
    } catch (err: any) {
      setMessages(m => m.map(msg =>
        msg.id === loadingMsg.id
          ? { ...msg, content: err?.response?.data?.detail ?? 'Something went wrong.', loading: false }
          : msg
      ))
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-base)' }}>
      {/* ── Header ───────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1.125rem 1.75rem',
        borderBottom: '1px solid var(--border-base)',
        background: 'var(--bg-surface)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(99,102,241,0.05))',
            border: '1px solid rgba(99,102,241,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <MessageSquare size={16} style={{ color: 'var(--brand-primary)' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '1rem', fontWeight: 800, letterSpacing: '-0.01em', color: 'var(--fg-primary)', lineHeight: 1.2 }}>Memory Chat</h1>
            <p style={{ fontSize: '0.72rem', color: 'var(--fg-muted)' }}>Ask questions about your project decisions</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
              padding: '0.4rem 0.75rem', borderRadius: '8px',
              background: 'transparent', border: '1px solid var(--border-base)',
              color: 'var(--fg-muted)', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600,
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(239,68,68,0.06)'
              e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)'
              e.currentTarget.style.color = '#ef4444'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.style.borderColor = 'var(--border-base)'
              e.currentTarget.style.color = 'var(--fg-muted)'
            }}
          >
            <Trash2 size={13} /> Clear
          </button>
        )}
      </div>

      {/* ── Messages Area ────────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 1.75rem' }}>
        {messages.length === 0 ? (
          /* Empty state */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '320px', textAlign: 'center' }}>
            <div style={{
              width: '60px', height: '60px', borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(99,102,241,0.04))',
              border: '1px solid rgba(99,102,241,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: '1.25rem',
              boxShadow: '0 0 24px rgba(99,102,241,0.12)',
            }}>
              <Bot size={26} style={{ color: 'var(--brand-primary)' }} />
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--fg-primary)', marginBottom: '0.5rem' }}>
              Ask about your project
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', maxWidth: '380px', lineHeight: 1.65, marginBottom: '2rem' }}>
              I'll search your decision memory and answer using real project history with cited sources.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.625rem', maxWidth: '560px', width: '100%' }}>
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  style={{
                    padding: '0.75rem 1rem', borderRadius: '10px', textAlign: 'left',
                    border: '1px solid var(--border-base)',
                    background: 'var(--bg-surface)',
                    color: 'var(--fg-secondary)', fontSize: '0.8rem', fontWeight: 500,
                    cursor: 'pointer', transition: 'all 0.15s ease',
                    display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--border-accent)'
                    e.currentTarget.style.background = 'rgba(99,102,241,0.04)'
                    e.currentTarget.style.color = 'var(--brand-primary)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--border-base)'
                    e.currentTarget.style.background = 'var(--bg-surface)'
                    e.currentTarget.style.color = 'var(--fg-secondary)'
                  }}
                >
                  <Sparkles size={12} style={{ color: 'var(--brand-primary)', marginTop: '2px', flexShrink: 0 }} />
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="chat-column" style={{ maxWidth: '760px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {messages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* ── Input Bar ────────────────────────────── */}
      <div style={{
        padding: '1rem 1.75rem 1.25rem',
        borderTop: '1px solid var(--border-base)',
        background: 'var(--bg-surface)',
        flexShrink: 0,
      }}>
        <div className="chat-column" style={{ maxWidth: '760px', margin: '0 auto', display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <textarea
              ref={textareaRef}
              placeholder="Ask about your project decisions… (Enter to send, Shift+Enter for new line)"
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={sending}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                border: '1.5px solid var(--border-base)',
                background: 'var(--bg-base)',
                color: 'var(--fg-primary)',
                fontSize: '0.875rem',
                fontFamily: 'Inter,sans-serif',
                resize: 'none',
                outline: 'none',
                lineHeight: 1.6,
                minHeight: '44px',
                maxHeight: '140px',
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                overflowY: 'auto',
              }}
              onFocus={e => {
                e.target.style.borderColor = 'var(--brand-primary)'
                e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'
              }}
              onBlur={e => {
                e.target.style.borderColor = 'var(--border-base)'
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>
          <button
            onClick={() => send()}
            disabled={sending || !input.trim()}
            style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: sending || !input.trim()
                ? 'var(--bg-surface-2)'
                : 'linear-gradient(135deg,#6366f1,#4f46e5)',
              border: 'none',
              color: sending || !input.trim() ? 'var(--fg-subtle)' : '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: sending || !input.trim() ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease',
              flexShrink: 0,
              boxShadow: sending || !input.trim() ? 'none' : '0 2px 8px rgba(99,102,241,0.35)',
            }}
          >
            <Send size={16} />
          </button>
        </div>
        <p style={{ maxWidth: '760px', margin: '0.5rem auto 0', fontSize: '0.68rem', color: 'var(--fg-subtle)', textAlign: 'center' }}>
          Memory Chat queries your local decision store. Answers are grounded in your recorded ADRs.
        </p>
      </div>
    </div>
  )
}

// ───────────────────────────────────────────────────
// CODE SYNTAX HIGHLIGHTING & PARSING
// ───────────────────────────────────────────────────
function parseMessageContent(text: string) {
  const parts = text.split(/```/g);
  return parts.map((part, index) => {
    // Odd indices are code blocks
    if (index % 2 === 1) {
      const firstLineEnd = part.indexOf('\n');
      let language = 'text';
      let code = part;
      if (firstLineEnd !== -1) {
        const langCandidate = part.substring(0, firstLineEnd).trim().toLowerCase();
        if (langCandidate) {
          language = langCandidate;
          code = part.substring(firstLineEnd + 1);
        }
      }
      return { type: 'code', language, content: code };
    }
    return { type: 'text', content: part };
  });
}

function highlightCode(code: string, language: string) {
  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (language === 'python' || language === 'py') {
    escaped = escaped.replace(/(#.*)/g, '<span class="code-comment">$1</span>');
    escaped = escaped.replace(/(".*?")/g, '<span class="code-string">$1</span>');
    escaped = escaped.replace(/('.*?')/g, '<span class="code-string">$1</span>');
    const keywords = ['def', 'class', 'import', 'from', 'as', 'return', 'if', 'else', 'elif', 'for', 'while', 'in', 'and', 'or', 'not', 'async', 'await', 'try', 'except', 'finally', 'pass', 'with', 'None', 'True', 'False'];
    keywords.forEach(kw => {
      const re = new RegExp(`\\b(${kw})\\b`, 'g');
      escaped = escaped.replace(re, '<span class="code-keyword">$1</span>');
    });
    const builtins = ['print', 'len', 'str', 'int', 'float', 'list', 'dict', 'set', 'tuple', 'super', 'self'];
    builtins.forEach(b => {
      const re = new RegExp(`\\b(${b})\\b`, 'g');
      escaped = escaped.replace(re, '<span class="code-builtin">$1</span>');
    });
    escaped = escaped.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\()/g, '<span class="code-function">$1</span>');
    escaped = escaped.replace(/\b(\d+)\b/g, '<span class="code-number">$1</span>');
  } else if (language === 'javascript' || language === 'typescript' || language === 'js' || language === 'ts' || language === 'json') {
    escaped = escaped.replace(/(\/\/.*)/g, '<span class="code-comment">$1</span>');
    escaped = escaped.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="code-comment">$1</span>');
    escaped = escaped.replace(/(".*?")/g, '<span class="code-string">$1</span>');
    escaped = escaped.replace(/('.*?')/g, '<span class="code-string">$1</span>');
    escaped = escaped.replace(/(`.*?`)/g, '<span class="code-string">$1</span>');
    const keywords = ['const', 'let', 'var', 'function', 'class', 'return', 'import', 'export', 'from', 'default', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'continue', 'async', 'await', 'try', 'catch', 'finally', 'new', 'this', 'true', 'false', 'null', 'undefined'];
    keywords.forEach(kw => {
      const re = new RegExp(`\\b(${kw})\\b`, 'g');
      escaped = escaped.replace(re, '<span class="code-keyword">$1</span>');
    });
    escaped = escaped.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)(?=\()/g, '<span class="code-function">$1</span>');
    escaped = escaped.replace(/\b(\d+)\b/g, '<span class="code-number">$1</span>');
  } else {
    escaped = escaped.replace(/(".*?")/g, '<span class="code-string">$1</span>');
    escaped = escaped.replace(/(#.*)/g, '<span class="code-comment">$1</span>');
    escaped = escaped.replace(/(\/\/.*)/g, '<span class="code-comment">$1</span>');
    escaped = escaped.replace(/\b(\d+)\b/g, '<span class="code-number">$1</span>');
  }

  return <code className="code-text" dangerouslySetInnerHTML={{ __html: escaped }} />;
}

function renderInlineCode(text: string) {
  const parts = text.split(/`([^`]+)`/g);
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return (
        <code
          key={index}
          style={{
            fontFamily: 'JetBrains Mono,monospace',
            fontSize: '0.78rem',
            padding: '2px 5px',
            borderRadius: '4px',
            background: 'var(--bg-surface-3)',
            color: 'var(--brand-primary)',
            border: '1px solid var(--border-base)',
          }}
        >
          {part}
        </code>
      );
    }
    return part;
  });
}

function CodeBlock({ content, language }: { content: string, language: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      background: '#09090b',
      borderRadius: '8px',
      border: '1px solid var(--border-strong)',
      margin: '0.75rem 0',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.4rem 0.75rem',
        background: 'var(--bg-surface-2)',
        borderBottom: '1px solid var(--border-base)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          {['#ff5f57','#febc2e','#28c840'].map(c => (
            <span key={c} style={{ width: '8px', height: '8px', borderRadius: '50%', background: c }} />
          ))}
          <span style={{ fontSize: '0.65rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--fg-muted)', marginLeft: '8px', textTransform: 'uppercase' }}>
            {language}
          </span>
        </div>
        <button
          onClick={copy}
          style={{
            background: 'transparent',
            border: 'none',
            color: copied ? 'var(--status-success)' : 'var(--fg-muted)',
            fontSize: '0.68rem',
            cursor: 'pointer',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
          }}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre style={{
        margin: 0,
        padding: '0.75rem 1rem',
        overflowX: 'auto',
        fontFamily: 'JetBrains Mono,monospace',
        fontSize: '0.75rem',
        lineHeight: 1.6,
        textAlign: 'left',
      }}>
        {highlightCode(content, language)}
      </pre>
    </div>
  );
}

function MessageBubble({ msg }: { msg: MessageEntry }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: isUser ? 'flex-end' : 'flex-start', alignItems: 'flex-end' }}>
      {!isUser && (
        <div style={{
          width: '32px', height: '32px', borderRadius: '10px', flexShrink: 0,
          background: 'linear-gradient(135deg,rgba(99,102,241,0.12),rgba(99,102,241,0.04))',
          border: '1px solid rgba(99,102,241,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Bot size={15} style={{ color: 'var(--brand-primary)' }} />
        </div>
      )}

      <div style={{ maxWidth: '78%', display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
        <div
          className={isUser ? 'chat-bubble-user' : 'chat-bubble-ai'}
          style={{ padding: '0.75rem 1.125rem', fontSize: '0.875rem', lineHeight: 1.65 }}
        >
          {msg.loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {[0, 0.15, 0.3].map((delay, i) => (
                <span
                  key={i}
                  style={{
                    width: '6px', height: '6px', borderRadius: '50%',
                    background: 'var(--fg-muted)',
                    display: 'inline-block',
                    animation: `bounceDot 1.2s ease-in-out ${delay}s infinite`,
                  }}
                />
              ))}
              <style>{`
                @keyframes bounceDot {
                  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
                  30% { transform: translateY(-6px); opacity: 1; }
                }
              `}</style>
            </div>
          ) : (
            <div style={{ whiteSpace: 'pre-wrap', margin: 0, textAlign: 'left' }}>
              {parseMessageContent(msg.content).map((block, i) => {
                if (block.type === 'code') {
                  return <CodeBlock key={i} content={block.content} language={block.language} />;
                }
                return <span key={i}>{renderInlineCode(block.content)}</span>;
              })}
            </div>
          )}
        </div>

        {/* Sources */}
        {!isUser && !msg.loading && msg.sources && msg.sources.length > 0 && (
          <div style={{ width: '100%' }}>
            <p style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.7rem', color: 'var(--fg-subtle)', fontWeight: 600, marginBottom: '0.375rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              <BookOpen size={10} /> Sources
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              {msg.sources.map((s) => (
                <div
                  key={s.id}
                  style={{
                    padding: '0.5rem 0.75rem', borderRadius: '8px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-base)',
                    display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap',
                  }}
                >
                  <CategoryBadge category={s.category} />
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--fg-secondary)', flex: 1 }}>{s.title}</span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--fg-subtle)' }}>{formatDate(s.created_at)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {isUser && (
        <div style={{
          width: '32px', height: '32px', borderRadius: '10px', flexShrink: 0,
          background: 'var(--bg-surface-2)', border: '1px solid var(--border-base)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <User size={15} style={{ color: 'var(--fg-muted)' }} />
        </div>
      )}
    </div>
  )
}
