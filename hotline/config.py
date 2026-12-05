"""Configuration, read from environment variables (a .env file in development).

Nothing here is secret-printing: never log the token, the key or the chat id.
"""
from __future__ import annotations

import os
import re
from dataclasses import dataclass
from typing import Mapping

# A phone number as a caller would dial it: digits, optional leading +, spaces.
_NUMBER = re.compile(r"^\+?[0-9][0-9 ]{1,18}[0-9]$")


class ConfigError(ValueError):
    pass


def parse_emergency_numbers(raw: str) -> tuple[tuple[str, str], ...]:
    """Parses 'Label=number;Label=number' into ((label, number), ...).

    Entries that are blank or still placeholders (e.g. '<number>') are dropped,
    so an unconfigured file yields an EMPTY tuple, never a made-up number.
    """
    out: list[tuple[str, str]] = []
    for part in (raw or "").split(";"):
        part = part.strip()
        if not part or "=" not in part:
            continue
        label, number = (x.strip() for x in part.split("=", 1))
        if label and _NUMBER.match(number):
            out.append((label, number))
    return tuple(out)


@dataclass(frozen=True)
class Config:
    gemini_api_key: str
    gemini_model: str
    gemini_voice: str
    gemini_language_code: str | None
    telegram_token: str
    telegram_chat_id: str
    emergency_numbers: tuple[tuple[str, str], ...]
    host: str
    port: int
    max_call_seconds: int
    max_concurrent_calls: int
    log_level: str
    gemini_api_key_fallback: str = ""


def load(env: Mapping[str, str] | None = None) -> Config:
    e = env if env is not None else os.environ

    def get(name: str, default: str = "") -> str:
        return (e.get(name) or default).strip()

    def get_int(name: str, default: int) -> int:
        raw = get(name)
        if not raw:
            return default
        try:
            return int(raw)
        except ValueError as exc:
            raise ConfigError(f"{name} must be a whole number") from exc

    return Config(
        gemini_api_key=get("GEMINI_API_KEY"),
        gemini_api_key_fallback=get("GEMINI_API_KEY_FALLBACK"),
        gemini_model=get("GEMINI_MODEL"),
        gemini_voice=get("GEMINI_VOICE", "Kore"),
        gemini_language_code=get("GEMINI_LANGUAGE_CODE") or None,
        telegram_token=get("TELEGRAM_BOT_TOKEN"),
        telegram_chat_id=get("TELEGRAM_CHAT_ID"),
        emergency_numbers=parse_emergency_numbers(get("EMERGENCY_NUMBERS")),
        host=get("AUDIOSOCKET_HOST", "127.0.0.1"),
        port=get_int("AUDIOSOCKET_PORT", 4010),
        # Gemini Live connections last roughly 10 minutes, so stay well under.
        max_call_seconds=get_int("MAX_CALL_SECONDS", 480),
        max_concurrent_calls=get_int("MAX_CONCURRENT_CALLS", 5),
        log_level=get("LOG_LEVEL", "INFO").upper(),
    )


def problems(cfg: Config, *, need_ai: bool = True, need_telegram: bool = True,
             need_numbers: bool = True) -> list[str]:
    """Human-readable list of what is missing. Empty means good to start."""
    out: list[str] = []
    if need_ai:
        if not cfg.gemini_api_key:
            out.append("GEMINI_API_KEY is not set")
        if not cfg.gemini_model:
            out.append("GEMINI_MODEL is not set (look up the current Live native-audio model id)")
    if need_telegram:
        if not cfg.telegram_token:
            out.append("TELEGRAM_BOT_TOKEN is not set")
        if not cfg.telegram_chat_id:
            out.append("TELEGRAM_CHAT_ID is not set")
    if need_numbers and not cfg.emergency_numbers:
        out.append(
            "EMERGENCY_NUMBERS is empty. The assistant must never invent numbers, so "
            "fill in verified numbers as 'Label=number;Label=number'"
        )
    if cfg.max_call_seconds < 30:
        out.append("MAX_CALL_SECONDS must be at least 30")
    return out
