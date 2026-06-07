# Codebase Memory AI

A persistent memory layer for AI-powered IDEs. The system stores architectural decisions, feature choices, and technical discussions so AI can answer questions using real project history instead of generic responses.

**Example:**
> "Why are we using PostgreSQL?"
> → "We chose PostgreSQL on June 1 because the payment service requires ACID transactions and complex relational queries."

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript + Vite + TailwindCSS |
| Backend | FastAPI (Python) |
| Database | SQLite (via SQLAlchemy async) |
| Vector DB | ChromaDB (persistent) |
| Embeddings | sentence-transformers (local) or OpenAI |
| LLM | OpenAI GPT models |

---

## Project Structure

```
├── backend/
│   ├── main.py                      # FastAPI app entrypoint
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env.example
│   └── app/
│       ├── config.py                # Settings (pydantic-settings)
│       ├── db/
│       │   └── database.py          # Async SQLAlchemy engine + session
│       ├── models/
│       │   ├── decision.py          # SQLAlchemy ORM model
│       │   └── schemas.py           # Pydantic v2 request/response schemas
│       ├── routes/
│       │   ├── decisions.py         # CRUD endpoints
│       │   └── memory.py            # Search, chat, extract, dashboard, timeline
│       ├── services/
│       │   ├── decision_service.py  # Business logic (SQLite + Chroma sync)
│       │   └── embedding_service.py # Local / OpenAI embedding abstraction
│       ├── vector_store/
│       │   └── chroma_store.py      # ChromaDB wrapper
│       └── llm/
│           └── llm_service.py       # OpenAI chat + extraction
│
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Dashboard.tsx        # Stats + charts + recent decisions
│       │   ├── DecisionList.tsx     # Paginated list + search + filter
│       │   ├── CreateDecision.tsx   # New decision form
│       │   ├── DecisionDetail.tsx   # View + edit + delete
│       │   ├── Timeline.tsx         # Chronological view
│       │   ├── SearchPage.tsx       # Semantic search UI
│       │   ├── ChatPage.tsx         # AI memory chat
│       │   └── Settings.tsx         # System status + config guide
│       ├── components/
│       │   ├── Layout.tsx           # Sidebar navigation
│       │   ├── DecisionCard.tsx     # Reusable decision card
│       │   ├── DecisionForm.tsx     # Create / edit form
│       │   ├── CategoryBadge.tsx    # Coloured category pill
│       │   └── ui/                  # shadcn-style primitives
│       ├── services/api.ts          # Axios API client
│       ├── types/index.ts           # TypeScript types
│       └── lib/utils.ts             # cn(), formatDate(), etc.
│
├── docker-compose.yml
└── README.md
```

---

## Quick Start (Local Development)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — add OPENAI_API_KEY if you want AI chat

# Start the server
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App available at: http://localhost:5173

---

## Docker

```bash
# Copy and configure the backend env file first
cp backend/.env.example backend/.env

# Start everything
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API docs: http://localhost:8000/docs

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | System health + config status |
| `POST` | `/api/decisions` | Create a decision |
| `GET` | `/api/decisions` | List decisions (with filter/search/pagination) |
| `GET` | `/api/decisions/{id}` | Get a decision |
| `PUT` | `/api/decisions/{id}` | Update a decision |
| `DELETE` | `/api/decisions/{id}` | Delete a decision |
| `GET` | `/api/decisions/export` | Export all decisions as JSON |
| `POST` | `/api/decisions/import` | Import decisions from JSON |
| `POST` | `/api/search` | Semantic search |
| `POST` | `/api/chat` | AI chat grounded in memory |
| `POST` | `/api/extract-memory` | Auto-extract decisions from text |
| `GET` | `/api/dashboard` | Dashboard stats |
| `GET` | `/api/timeline` | Chronological decision timeline |

---

## Features

- **Decision Management** — Create, edit, delete, search decisions with full metadata
- **Semantic Search** — Embed queries and retrieve the most relevant decisions using cosine similarity
- **AI Memory Chat** — Ask questions; the system retrieves context and generates grounded answers
- **Decision Timeline** — Visual chronological view grouped by date
- **Dashboard** — Stats, category chart, top tags, recent decisions
- **Auto Memory Extraction** — POST commit messages or meeting notes; AI extracts structured decisions
- **Import / Export** — Full JSON backup and restore
- **Dual Embedding Backends** — Local (sentence-transformers, free) or OpenAI (higher quality)

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `OPENAI_API_KEY` | *(empty)* | Required for `/chat` and `/extract-memory` |
| `EMBEDDING_BACKEND` | `local` | `"local"` or `"openai"` |
| `OPENAI_MODEL` | `gpt-4o-mini` | Chat completion model |
| `DATABASE_URL` | `sqlite+aiosqlite:///./data/codebase_memory.db` | SQLite path |
| `CHROMA_PERSIST_DIR` | `./data/chroma` | ChromaDB storage directory |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Allowed frontend origins |
| `SEARCH_TOP_K` | `5` | Max results per semantic search |

---

## Architecture Decisions

**Why SQLite + ChromaDB (dual store)?**
SQLite is the source of truth for structured data (CRUD, filtering, pagination). ChromaDB holds only embeddings and lightweight metadata for fast vector similarity queries. On every write, both stores are updated in sync — if ChromaDB fails, the structured data is still safe.

**Why sentence-transformers as the default?**
It runs fully offline with no API costs. `all-MiniLM-L6-v2` is 80MB and produces 384-dim embeddings that work well for short technical text. Switch to `EMBEDDING_BACKEND=openai` for higher-quality semantic matching when precision matters.

**Why async SQLAlchemy?**
FastAPI is async-native. Using aiosqlite + async sessions means database I/O never blocks the event loop, keeping the API responsive during heavy search loads.
