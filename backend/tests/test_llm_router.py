import asyncio

import pytest

from config import get_settings


@pytest.fixture(autouse=True)
def clear_settings():
    from integrations import llm as llm_mod

    get_settings.cache_clear()
    llm_mod.reset_ollama_cooldown()
    yield
    get_settings.cache_clear()
    llm_mod.reset_ollama_cooldown()


@pytest.mark.asyncio
async def test_race_faster_provider_wins(monkeypatch):
    from integrations import llm as llm_mod

    monkeypatch.setenv("LLM_PROVIDER", "auto")
    monkeypatch.setenv("OLLAMA_ENABLED", "true")
    monkeypatch.setenv("QWEN_API_KEY", "fake-key")
    get_settings.cache_clear()

    class FakeOllama:
        async def is_available(self):
            return True

        async def chat(self, **kwargs):
            await asyncio.sleep(0.05)
            return '{"from":"ollama"}'

    class FakeQwen:
        async def chat(self, **kwargs):
            return '{"from":"qwen"}'

    monkeypatch.setattr(
        "integrations.ollama.client.OllamaClient",
        lambda: FakeOllama(),
    )
    monkeypatch.setattr(
        "integrations.qwen.client.QwenClient",
        lambda: FakeQwen(),
    )

    result = await llm_mod.chat_with_fallback(
        system="sys", user="user", json_mode=True
    )
    assert result == ('{"from":"qwen"}', "qwen")


@pytest.mark.asyncio
async def test_race_ollama_wins_when_faster(monkeypatch):
    from integrations import llm as llm_mod

    monkeypatch.setenv("LLM_PROVIDER", "auto")
    monkeypatch.setenv("OLLAMA_ENABLED", "true")
    monkeypatch.setenv("QWEN_API_KEY", "fake-key")
    get_settings.cache_clear()

    class FakeOllama:
        async def is_available(self):
            return True

        async def chat(self, **kwargs):
            return '{"from":"ollama"}'

    class FakeQwen:
        async def chat(self, **kwargs):
            await asyncio.sleep(0.05)
            return '{"from":"qwen"}'

    monkeypatch.setattr(
        "integrations.ollama.client.OllamaClient",
        lambda: FakeOllama(),
    )
    monkeypatch.setattr(
        "integrations.qwen.client.QwenClient",
        lambda: FakeQwen(),
    )

    result = await llm_mod.chat_with_fallback(system="sys", user="user")
    assert result == ('{"from":"ollama"}', "ollama")


@pytest.mark.asyncio
async def test_ollama_fail_qwen_still_wins(monkeypatch):
    from integrations import llm as llm_mod

    monkeypatch.setenv("LLM_PROVIDER", "auto")
    monkeypatch.setenv("OLLAMA_ENABLED", "true")
    monkeypatch.setenv("QWEN_API_KEY", "fake-key")
    get_settings.cache_clear()

    class FakeOllama:
        async def is_available(self):
            return False

        async def chat(self, **kwargs):
            raise RuntimeError("should not chat")

    class FakeQwen:
        async def chat(self, **kwargs):
            return '{"from":"qwen"}'

    monkeypatch.setattr(
        "integrations.ollama.client.OllamaClient",
        lambda: FakeOllama(),
    )
    monkeypatch.setattr(
        "integrations.qwen.client.QwenClient",
        lambda: FakeQwen(),
    )

    result = await llm_mod.chat_with_fallback(system="sys", user="user")
    assert result == ('{"from":"qwen"}', "qwen")


@pytest.mark.asyncio
async def test_both_fail_returns_none(monkeypatch):
    from integrations import llm as llm_mod

    monkeypatch.setenv("LLM_PROVIDER", "auto")
    monkeypatch.setenv("OLLAMA_ENABLED", "true")
    monkeypatch.setenv("QWEN_API_KEY", "")
    monkeypatch.setenv("DASHSCOPE_API_KEY", "")
    get_settings.cache_clear()

    class FakeOllama:
        async def is_available(self):
            return False

    monkeypatch.setattr(
        "integrations.ollama.client.OllamaClient",
        lambda: FakeOllama(),
    )

    result = await llm_mod.chat_with_fallback(system="sys", user="user")
    assert result is None


@pytest.mark.asyncio
async def test_rules_provider_skips_llms(monkeypatch):
    from integrations import llm as llm_mod

    monkeypatch.setenv("LLM_PROVIDER", "rules")
    monkeypatch.setenv("QWEN_API_KEY", "fake")
    get_settings.cache_clear()

    result = await llm_mod.chat_with_fallback(system="sys", user="user")
    assert result is None


@pytest.mark.asyncio
async def test_ollama_timeout_trips_cooldown(monkeypatch):
    from integrations import llm as llm_mod

    monkeypatch.setenv("LLM_PROVIDER", "auto")
    monkeypatch.setenv("OLLAMA_ENABLED", "true")
    monkeypatch.setenv("QWEN_API_KEY", "fake-key")
    get_settings.cache_clear()
    llm_mod.reset_ollama_cooldown()

    calls = {"n": 0}

    class FakeOllama:
        async def is_available(self):
            return True

        async def chat(self, **kwargs):
            calls["n"] += 1
            raise RuntimeError("Ollama timed out after 120s (model=granite4.1:8b).")

    class FakeQwen:
        async def chat(self, **kwargs):
            return '{"from":"qwen"}'

    monkeypatch.setattr(
        "integrations.ollama.client.OllamaClient",
        lambda: FakeOllama(),
    )
    monkeypatch.setattr(
        "integrations.qwen.client.QwenClient",
        lambda: FakeQwen(),
    )

    first = await llm_mod.chat_with_fallback(system="sys", user="user")
    second = await llm_mod.chat_with_fallback(system="sys", user="user")
    assert first == ('{"from":"qwen"}', "qwen")
    assert second == ('{"from":"qwen"}', "qwen")
    assert calls["n"] == 1  # second call skips Ollama during cooldown
