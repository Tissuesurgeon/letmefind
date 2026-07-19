"""Shared chat-LLM router: race Ollama (Granite) + Qwen, first success wins."""

from __future__ import annotations

import asyncio
import logging
import time

from config import get_settings

logger = logging.getLogger(__name__)

# After a hard Ollama failure (timeout / overload), skip Ollama briefly so
# parallel extract calls do not each wait the full timeout.
_OLLAMA_COOLDOWN_UNTIL = 0.0
_OLLAMA_COOLDOWN_SECONDS = 90.0


def _ollama_cooling_down() -> bool:
    return time.monotonic() < _OLLAMA_COOLDOWN_UNTIL


def _trip_ollama_cooldown(reason: str) -> None:
    global _OLLAMA_COOLDOWN_UNTIL
    _OLLAMA_COOLDOWN_UNTIL = time.monotonic() + _OLLAMA_COOLDOWN_SECONDS
    logger.warning(
        "Ollama cooldown %ss after failure: %s",
        int(_OLLAMA_COOLDOWN_SECONDS),
        reason,
    )


def reset_ollama_cooldown() -> None:
    """Test helper — clear the Ollama skip window."""
    global _OLLAMA_COOLDOWN_UNTIL
    _OLLAMA_COOLDOWN_UNTIL = 0.0


async def _chat_ollama(
    *,
    system: str,
    user: str,
    json_mode: bool,
    temperature: float,
    max_tokens: int,
) -> tuple[str, str]:
    from integrations.ollama.client import OllamaClient

    client = OllamaClient()
    if not await client.is_available():
        raise RuntimeError("Ollama unavailable")
    try:
        text = await client.chat(
            system=system,
            user=user,
            temperature=temperature,
            json_mode=json_mode,
            max_tokens=max_tokens,
        )
    except Exception as exc:  # noqa: BLE001
        msg = str(exc)
        if "timed out" in msg.lower() or "cannot reach" in msg.lower():
            _trip_ollama_cooldown(msg)
        raise
    if not text or not text.strip():
        raise RuntimeError("Empty Ollama response")
    return text.strip(), "ollama"


async def _chat_qwen(
    *,
    system: str,
    user: str,
    json_mode: bool,
    temperature: float,
    max_tokens: int,
) -> tuple[str, str]:
    from integrations.qwen.client import QwenClient

    client = QwenClient()
    text = await client.chat(
        system=system,
        user=user,
        temperature=temperature,
        max_tokens=max_tokens,
        json_mode=json_mode,
    )
    if not text or not text.strip():
        raise RuntimeError("Empty Qwen response")
    return text.strip(), "qwen"


async def chat_with_fallback(
    *,
    system: str,
    user: str,
    json_mode: bool = False,
    temperature: float = 0.4,
    max_tokens: int = 512,
    provider: str | None = None,
) -> tuple[str, str] | None:
    """Return ``(text, provider)`` from the first successful LLM, or ``None``.

    Provider selection follows ``provider`` override or ``settings.llm_provider``:
    - ``rules``: skip LLMs (heuristics only)
    - ``auto``: race Ollama and Qwen; first success wins
    - ``ollama`` / ``qwen``: that provider only
    """
    settings = get_settings()
    selected = (provider or settings.llm_provider).lower().strip()
    if selected == "rules":
        return None
    # If Qwen-only was requested but not configured, fall back to global setting.
    if selected == "qwen" and not settings.qwen_configured:
        selected = settings.llm_provider.lower().strip()
        if selected == "rules":
            return None
    provider = selected

    kwargs = {
        "system": system,
        "user": user,
        "json_mode": json_mode,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }

    runners: list[tuple[str, object]] = []
    use_ollama = (
        settings.ollama_enabled
        and provider in ("auto", "ollama")
        and not _ollama_cooling_down()
    )
    use_qwen = settings.qwen_configured and provider in ("auto", "qwen")

    if use_ollama:
        runners.append(("ollama", _chat_ollama(**kwargs)))
    if use_qwen:
        runners.append(("qwen", _chat_qwen(**kwargs)))

    if not runners:
        return None

    # Single provider — no race needed
    if len(runners) == 1:
        name, coro = runners[0]
        try:
            return await coro  # type: ignore[misc]
        except Exception as exc:  # noqa: BLE001
            logger.warning("%s chat failed: %s", name, exc)
            return None

    tasks = {
        asyncio.create_task(coro, name=name): name  # type: ignore[arg-type]
        for name, coro in runners
    }
    pending: set[asyncio.Task] = set(tasks)

    try:
        while pending:
            done, pending = await asyncio.wait(
                pending, return_when=asyncio.FIRST_COMPLETED
            )
            for task in done:
                name = tasks[task]
                try:
                    result = task.result()
                except asyncio.CancelledError:
                    continue
                except Exception as exc:  # noqa: BLE001
                    logger.warning("%s chat failed: %s", name, exc)
                    continue
                if result:
                    logger.info("LLM race won by %s", name)
                    return result
        return None
    finally:
        for task in pending:
            task.cancel()
        if pending:
            await asyncio.gather(*pending, return_exceptions=True)
