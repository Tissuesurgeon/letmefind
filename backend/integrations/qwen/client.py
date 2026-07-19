"""Qwen via Alibaba Cloud Model Studio (OpenAI-compatible API)."""

from __future__ import annotations

import logging

from openai import AsyncOpenAI

from config import get_settings

logger = logging.getLogger(__name__)

# Try configured model first, then common DashScope chat models.
_MODEL_FALLBACKS = (
    "qwen-max",
    "qwen-plus",
    "qwen-turbo",
    "qwen-plus-latest",
    "qwen2.5-72b-instruct",
)


class QwenError(Exception):
    pass


class QwenClient:
    def __init__(self) -> None:
        settings = get_settings()
        if not settings.effective_qwen_api_key:
            raise QwenError(
                "Qwen API key not configured (set QWEN_API_KEY or DASHSCOPE_API_KEY)"
            )
        self.base_url = settings.qwen_base_url.rstrip("/")
        self.chat_model = settings.qwen_chat_model
        self.client = AsyncOpenAI(
            api_key=settings.effective_qwen_api_key,
            base_url=self.base_url,
        )

    @staticmethod
    def is_configured() -> bool:
        return bool(get_settings().effective_qwen_api_key)

    def _candidate_models(self, model: str | None) -> list[str]:
        primary = model or self.chat_model
        out: list[str] = []
        for m in (primary, *_MODEL_FALLBACKS):
            if m and m not in out:
                out.append(m)
        return out

    async def chat(
        self,
        *,
        system: str,
        user: str,
        model: str | None = None,
        temperature: float = 0.4,
        max_tokens: int = 512,
        json_mode: bool = False,
    ) -> str:
        last_exc: Exception | None = None
        for candidate in self._candidate_models(model):
            kwargs: dict = {
                "model": candidate,
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
                "temperature": temperature,
                "max_tokens": max_tokens,
            }
            if json_mode:
                kwargs["response_format"] = {"type": "json_object"}
            try:
                response = await self.client.chat.completions.create(**kwargs)
            except Exception as exc:  # noqa: BLE001
                last_exc = exc
                msg = str(exc)
                access_denied = (
                    "AccessDenied" in msg
                    or "Model access denied" in msg
                    or "does not exist" in msg.lower()
                )
                if access_denied:
                    logger.info("Qwen model %s unavailable, trying next: %s", candidate, msg[:120])
                    continue
                raise QwenError(msg.strip() or "Qwen request failed") from exc

            content = (response.choices[0].message.content or "").strip()
            if not content:
                raise QwenError("Empty response from Qwen")
            if candidate != (model or self.chat_model):
                logger.info("Qwen using fallback model %s", candidate)
            return content

        raise QwenError(
            str(last_exc).strip()
            if last_exc
            else "Qwen request failed (no models available for this API key)"
        )
