"""Application settings from the root .env only."""

from functools import lru_cache
from pathlib import Path

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_DIR = Path(__file__).resolve().parents[1]
ROOT_ENV = ROOT_DIR / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(ROOT_ENV),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # LLM: race Ollama (Granite) + Qwen; first success wins
    llm_provider: str = "auto"  # auto | ollama | qwen | rules
    # Page extract runs many parallel chats — prefer cloud Qwen to avoid Ollama stampede.
    extract_llm_provider: str = "qwen"  # qwen | auto | ollama | rules
    ollama_enabled: bool = True
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "granite4.1:8b"
    ollama_timeout_seconds: float = 120.0

    qwen_api_key: str = ""
    dashscope_api_key: str = ""
    qwen_base_url: str = (
        "https://dashscope-intl.aliyuncs.com/compatible-mode/v1"
    )
    qwen_chat_model: str = "qwen-max"

    tavily_api_key: str = ""

    monad_rpc_url: str = "https://testnet-rpc.monad.xyz"
    hotel_registry_address: str = ""
    deployer_private_key: str = ""

    cors_origins: str = "http://localhost:3000"
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000

    @model_validator(mode="after")
    def _alias_dashscope(self) -> "Settings":
        if not self.qwen_api_key and self.dashscope_api_key:
            self.qwen_api_key = self.dashscope_api_key
        return self

    @property
    def effective_qwen_api_key(self) -> str:
        return self.qwen_api_key or self.dashscope_api_key

    @property
    def qwen_configured(self) -> bool:
        return bool(self.effective_qwen_api_key)

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
