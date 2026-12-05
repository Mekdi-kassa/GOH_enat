# -*- coding: utf-8 -*-
"""The report_incident tool: validation, the CONSENT GUARD, and Telegram delivery.

Rules enforced in CODE (not only in the prompt):
  * A report is rejected unless `caller_consented` is exactly the boolean True.
    The strings "true"/"yes", the number 1, None, or a missing field are all
    rejected, so a confused or manipulated model cannot send a report.
  * Telegram carries only: urgency, time (Africa/Addis_Ababa), location,
    callback_ok, contact (only if given) and the Amharic summary.
  * Nothing is logged except the outcome. Never log the summary, location or
    contact. Never log the bot token.
"""
from __future__ import annotations

import asyncio
import logging
from datetime import datetime
from typing import Any, Awaitable, Callable, Protocol
from zoneinfo import ZoneInfo

import httpx

log = logging.getLogger("hotline.report")

TIMEZONE = ZoneInfo("Africa/Addis_Ababa")
URGENCIES = ("emergency", "urgent", "non_urgent")

MAX_SUMMARY = 1500
MAX_LOCATION = 300
MAX_CONTACT = 100

# Declaration given to Gemini (function calling).
REPORT_TOOL: dict[str, Any] = {
    "name": "report_incident",
    "description": (
        "Send ONE short written report to a human responder on Telegram. Call this ONLY after the "
        "caller has clearly said yes to sending it, after you read the report back to her. Never "
        "call it without her clear consent."
    ),
    "parameters": {
        "type": "object",
        "properties": {
            "summary": {
                "type": "string",
                "description": "Short factual summary IN AMHARIC, third person, only what she said.",
            },
            "location": {
                "type": "string",
                "description": "City, sub-city, kebele and/or landmark she gave. Empty if unknown.",
            },
            "urgency": {
                "type": "string",
                "enum": list(URGENCIES),
                "description": "emergency = immediate danger or serious injury now; urgent = recent or "
                               "ongoing violence/fear, needs contact soon; non_urgent = information or support.",
            },
            "callback_ok": {
                "type": "boolean",
                "description": "True only if she said it is safe to call her back.",
            },
            "contact": {
                "type": "string",
                "description": "Name or phone number ONLY if she volunteered it for the responder. Else empty.",
            },
            "caller_consented": {
                "type": "boolean",
                "description": "True ONLY if she clearly said yes to sending this report.",
            },
        },
        "required": ["summary", "urgency", "caller_consented"],
    },
}


class Sender(Protocol):
    async def send(self, text: str) -> bool: ...


def validate_report(args: Any) -> tuple[dict[str, Any] | None, str | None]:
    """Returns (clean_report, None) or (None, error_code). Consent is checked FIRST."""
    if not isinstance(args, dict):
        return None, "invalid_arguments"

    # The consent guard. `is True` on purpose: no truthy lookalikes are accepted.
    if args.get("caller_consented") is not True:
        return None, "consent_missing"

    summary = args.get("summary")
    if not isinstance(summary, str) or not summary.strip():
        return None, "invalid_summary"
    urgency = args.get("urgency")
    if urgency not in URGENCIES:
        return None, "invalid_urgency"

    location = args.get("location") or ""
    contact = args.get("contact") or ""
    if not isinstance(location, str) or not isinstance(contact, str):
        return None, "invalid_arguments"
    callback_ok = args.get("callback_ok", False)
    if not isinstance(callback_ok, bool):
        callback_ok = False  # unknown means "do not call back"

    return {
        "summary": summary.strip()[:MAX_SUMMARY],
        "urgency": urgency,
        "location": location.strip()[:MAX_LOCATION],
        "callback_ok": callback_ok,
        "contact": contact.strip()[:MAX_CONTACT],
    }, None


def format_telegram(report: dict[str, Any], now: datetime) -> str:
    """Plain text (no markup, so nothing in the summary can be interpreted)."""
    when = now.astimezone(TIMEZONE).strftime("%Y-%m-%d %H:%M")
    lines = [
        f"URGENCY: {report['urgency'].upper()}",
        f"Time: {when} (Africa/Addis_Ababa)",
        f"Location: {report['location'] or 'not given'}",
        f"Safe to call back: {'yes' if report['callback_ok'] else 'no / not known'}",
    ]
    if report["contact"]:
        lines.append(f"Contact (given by caller): {report['contact']}")
    lines += ["", "Summary (Amharic):", report["summary"]]
    return "\n".join(lines)


class TelegramSender:
    """Sends one message to ONE chat id. Retries once on failure."""

    def __init__(self, token: str, chat_id: str, *, client: httpx.AsyncClient | None = None,
                 retry_delay: float = 1.0, base_url: str = "https://api.telegram.org"):
        self._token = token
        self._chat_id = chat_id
        self._client = client
        self._retry_delay = retry_delay
        self._base = base_url

    async def _post(self, client: httpx.AsyncClient, text: str) -> bool:
        resp = await client.post(
            f"{self._base}/bot{self._token}/sendMessage",
            json={"chat_id": self._chat_id, "text": text, "disable_web_page_preview": True},
            timeout=10.0,
        )
        if resp.status_code != 200:
            return False
        try:
            return resp.json().get("ok") is True
        except ValueError:
            return False

    async def send(self, text: str) -> bool:
        owns = self._client is None
        client = self._client or httpx.AsyncClient()
        try:
            for attempt in (1, 2):
                try:
                    if await self._post(client, text):
                        return True
                except httpx.HTTPError:
                    pass  # network problem: fall through to the retry
                if attempt == 1:
                    await asyncio.sleep(self._retry_delay)
            return False
        finally:
            if owns:
                await client.aclose()


class ReportService:
    """Handles the model's report_incident calls."""

    def __init__(self, sender: Sender, now: Callable[[], datetime] | None = None):
        self._sender = sender
        self._now = now or (lambda: datetime.now(TIMEZONE))

    async def handle(self, args: Any) -> dict[str, Any]:
        """Returns the tool response given back to the model. Never raises."""
        report, error = validate_report(args)
        if error is not None or report is None:
            log.info("report rejected: %s", error)
            if error == "consent_missing":
                return {"ok": False, "error": error,
                        "note": "The caller has not clearly agreed. Do not send. Ask her permission first."}
            return {"ok": False, "error": error}

        ok = False
        try:
            ok = await self._sender.send(format_telegram(report, self._now()))
        except Exception:  # noqa: BLE001  never let a delivery bug reach the caller
            ok = False
        log.info("report sent: %s", ok)
        return {"ok": True} if ok else {"ok": False, "error": "send_failed"}
