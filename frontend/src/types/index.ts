// ── Core domain types ──────────────────────────────────────────────────────

export interface Decision {
  id: string
  title: string
  category: string
  decision: string
  reason?: string | null
  alternatives?: string | null
  tags: string[]
  author?: string | null
  source: 'manual' | 'extracted' | 'imported'
  created_at: string
  updated_at: string
}

export interface DecisionCreate {
  title: string
  category: string
  decision: string
  reason?: string
  alternatives?: string
  tags?: string[]
  author?: string
}

export interface DecisionUpdate {
  title?: string
  category?: string
  decision?: string
  reason?: string
  alternatives?: string
  tags?: string[]
  author?: string
}

// ── List / Pagination ──────────────────────────────────────────────────────

export interface DecisionListResponse {
  decisions: Decision[]
  total: number
  skip: number
  limit: number
}

// ── Search ─────────────────────────────────────────────────────────────────

export interface SearchResult {
  decision: Decision
  score: number
  relevance: 'high' | 'medium' | 'low'
}

export interface SearchResponse {
  query: string
  results: SearchResult[]
  total: number
}

// ── Chat ───────────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatResponse {
  answer: string
  sources: Decision[]
  model: string
}

// ── Memory Extraction ──────────────────────────────────────────────────────

export interface ExtractResponse {
  extracted: Partial<Decision>[]
  saved: Decision[]
  count: number
}

// ── Dashboard ──────────────────────────────────────────────────────────────

export interface CategoryCount {
  category: string
  count: number
}

export interface TagCount {
  tag: string
  count: number
}

export interface DashboardData {
  total_decisions: number
  categories: CategoryCount[]
  recent_decisions: Decision[]
  top_tags: TagCount[]
  decisions_this_week: number
  decisions_this_month: number
}

// ── Timeline ───────────────────────────────────────────────────────────────

export interface TimelineItem {
  date: string
  decisions: Decision[]
}

export interface TimelineData {
  items: TimelineItem[]
  total: number
}

// ── Import / Export ────────────────────────────────────────────────────────

export interface ExportData {
  decisions: Decision[]
  exported_at: string
  count: number
}

// ── Health ─────────────────────────────────────────────────────────────────

export interface HealthData {
  status: string
  embedding_backend: string
  openai_configured: boolean
  vector_store_count: number
}

export const CATEGORIES = [
  'Database',
  'Authentication',
  'Architecture',
  'Frontend',
  'Backend',
  'DevOps',
  'Security',
  'Performance',
  'API',
  'Testing',
  'Deployment',
  'Infrastructure',
  'Other',
] as const

export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_COLORS: Record<string, string> = {
  Database: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  Authentication: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  Architecture: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  Frontend: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
  Backend: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  DevOps: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  Security: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  Performance: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200',
  API: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
  Testing: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200',
  Deployment: 'bg-lime-100 text-lime-800 dark:bg-lime-900 dark:text-lime-200',
  Infrastructure: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  Other: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
}
