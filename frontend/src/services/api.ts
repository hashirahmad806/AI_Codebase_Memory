/**
 * Centralised API client.
 *
 * All requests go through this axios instance so we can add auth headers,
 * handle 401 redirects, and centralise error formatting in one place.
 */
import axios from 'axios'
import type {
  Decision,
  DecisionCreate,
  DecisionUpdate,
  DecisionListResponse,
  SearchResponse,
  ChatMessage,
  ChatResponse,
  ExtractResponse,
  DashboardData,
  TimelineData,
  ExportData,
  HealthData,
} from '@/types'

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ── Decisions ──────────────────────────────────────────────────────────────

export const decisionsApi = {
  list: (params?: {
    skip?: number
    limit?: number
    category?: string
    tag?: string
    search?: string
  }) =>
    apiClient
      .get<DecisionListResponse>('/decisions', { params })
      .then((r) => r.data),

  get: (id: string) =>
    apiClient.get<Decision>(`/decisions/${id}`).then((r) => r.data),

  create: (data: DecisionCreate) =>
    apiClient.post<Decision>('/decisions', data).then((r) => r.data),

  update: (id: string, data: DecisionUpdate) =>
    apiClient.put<Decision>(`/decisions/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    apiClient.delete(`/decisions/${id}`).then((r) => r.data),

  export: () =>
    apiClient.get<ExportData>('/decisions/export').then((r) => r.data),

  import: (decisions: DecisionCreate[]) =>
    apiClient
      .post<{ imported: number; decisions: Decision[] }>('/decisions/import', {
        decisions,
      })
      .then((r) => r.data),
}

// ── Memory / Search / Chat ─────────────────────────────────────────────────

export const memoryApi = {
  search: (query: string, top_k = 5, category?: string) =>
    apiClient
      .post<SearchResponse>('/search', { query, top_k, category })
      .then((r) => r.data),

  chat: (question: string, history: ChatMessage[] = []) =>
    apiClient
      .post<ChatResponse>('/chat', { question, history })
      .then((r) => r.data),

  extract: (text: string, author?: string) =>
    apiClient
      .post<ExtractResponse>('/extract-memory', { text, author })
      .then((r) => r.data),

  dashboard: () =>
    apiClient.get<DashboardData>('/dashboard').then((r) => r.data),

  timeline: () =>
    apiClient.get<TimelineData>('/timeline').then((r) => r.data),

  health: () =>
    apiClient.get<HealthData>('/health').then((r) => r.data),
}
