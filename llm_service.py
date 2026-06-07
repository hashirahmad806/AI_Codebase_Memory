"""
LLM service wrapping OpenAI chat completions.

Two main operations:
  1. chat()          — Answer questions grounded in retrieved project memories
  2. extract()       — Parse unstructured text → structured decision objects
"""
import json
import logging
from typing import Optional
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

CHAT_SYSTEM_PROMPT = """You are a knowledgeable assistant for a software development project.
You have access to the project's decision memory — architectural choices, technical decisions, 
and rationale that the team has recorded over time.

Your job is to answer questions using this project memory as your primary source.
Be specific, cite the actual decisions, and include dates when available.
If the memory doesn't contain relevant information, say so clearly rather than guessing.
Keep answers concise but complete."""

CHAT_MEMORY_TEMPLATE = """## Project Memory (Retrieved Decisions)

{memories}

---

Answer the following question using the project memory above.
If multiple decisions are relevant, synthesize them into a coherent answer.
Always reference specific decisions when possible."""

EXTRACT_SYSTEM_PROMPT = """You are an expert at extracting structured architectural and technical decisions 
from unstructured text like commit messages, PR descriptions, and meeting notes.

Extract ALL distinct decisions from the input. For each decision, return a JSON object.
Be thorough — a single paragraph may contain multiple decisions.

Valid categories: Database, Authentication, Architecture, Frontend, Backend, DevOps, 
Security, Performance, API, Testing, Deployment, Infrastructure, Other

Return a JSON array of objects with this exact schema:
[
  {
    "title": "Short descriptive title (max 100 chars)",
    "category": "One of the valid categories above",
    "decision": "What was decided (1-3 sentences)",
    "reason": "Why this decision was made (or null)",
    "alternatives": "What alternatives were considered (or null)",
    "tags": ["relevant", "lowercase", "tags"]
  }
]

Return ONLY the JSON array, no other text."""


def _build_memory_context(decisions: list[dict]) -> str:
    """Format retrieved decisions into the prompt context."""
    if not decisions:
        return "No relevant project decisions found."

    parts = []
    for i, d in enumerate(decisions, 1):
        tags_str = ", ".join(d.get("tags", []) or []) or "none"
        date_str = d.get("created_at", "")[:10] if d.get("created_at") else "unknown date"
        parts.append(
            f"**[{i}] {d['title']}** ({d['category']}) — {date_str}\n"
            f"Decision: {d['decision']}\n"
            f"Reason: {d.get('reason') or 'Not specified'}\n"
            f"Tags: {tags_str}"
        )
    return "\n\n".join(parts)


class LLMService:
    def __init__(self):
        if not settings.openai_api_key:
            logger.warning("OPENAI_API_KEY not set — LLM features disabled")
            self._client = None
        else:
            import openai
            self._client = openai.OpenAI(api_key=settings.openai_api_key)

    def _require_client(self):
        if not self._client:
            raise ValueError(
                "OPENAI_API_KEY is not configured. Set it in your .env file to use AI features."
            )

    async def chat(
        self,
        question: str,
        retrieved_decisions: list[dict],
        history: Optional[list[dict]] = None,
    ) -> str:
        """Answer a question grounded in project memory."""
        self._require_client()

        memory_context = _build_memory_context(retrieved_decisions)
        system_with_memory = (
            CHAT_SYSTEM_PROMPT
            + "\n\n"
            + CHAT_MEMORY_TEMPLATE.format(memories=memory_context)
        )

        messages = [{"role": "system", "content": system_with_memory}]

        # Include recent history (last 6 turns max)
        if history:
            messages.extend(history[-6:])

        messages.append({"role": "user", "content": question})

        response = self._client.chat.completions.create(
            model=settings.openai_model,
            messages=messages,
            temperature=0.3,
            max_tokens=1000,
        )
        return response.choices[0].message.content

    async def extract_decisions(self, text: str) -> list[dict]:
        """Extract structured decisions from unstructured text."""
        self._require_client()

        response = self._client.chat.completions.create(
            model=settings.openai_model,
            messages=[
                {"role": "system", "content": EXTRACT_SYSTEM_PROMPT},
                {"role": "user", "content": f"Extract all decisions from this text:\n\n{text}"},
            ],
            temperature=0.1,
            max_tokens=2000,
            response_format={"type": "json_object"},
        )

        raw = response.choices[0].message.content
        try:
            # GPT sometimes wraps in {"decisions": [...]}
            parsed = json.loads(raw)
            if isinstance(parsed, list):
                return parsed
            # Look for array in any top-level key
            for v in parsed.values():
                if isinstance(v, list):
                    return v
            return []
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse extraction response: {e}\nRaw: {raw}")
            return []


_llm: Optional[LLMService] = None


def get_llm_service() -> LLMService:
    global _llm
    if _llm is None:
        _llm = LLMService()
    return _llm
