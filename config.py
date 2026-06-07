from pydantic_settings import BaseSettings
from functools import lru_cache
import os


class Settings(BaseSettings):
    openai_api_key: str = ""
    embedding_backend: str = "local"  # "openai" or "local"
    openai_model: str = "gpt-4o-mini"
    database_url: str = "sqlite+aiosqlite:///./data/codebase_memory.db"
    chroma_persist_dir: str = "./data/chroma"
    cors_origins: str = "http://localhost:5173,http://localhost:3000"
    secret_key: str = "dev-secret-change-me"
    search_top_k: int = 5

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",")]

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
