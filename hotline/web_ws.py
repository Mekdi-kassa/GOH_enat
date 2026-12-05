"""WebSocket bridge between the React web app and Gemini Live (Amharic).

Reuses Config, GeminiLiveSession, prompt, and Telegram report tooling from the
hotline package without modifying any existing files.

Run:
    cd /Users/mac/Desktop/GVB/GBV/hotline
    python3 web_ws.py

Listens on ws://127.0.0.1:8765 by default (override with WEB_WS_HOST / WEB_WS_PORT).
Privacy: never logs audio, text, or API keys.
"""
from __future__ import annotations

import asyncio
import json
import logging
import os

from dotenv import load_dotenv
import websockets

from ai import AudioOut, GeminiLiveSession, GoAway, Interrupted, ToolCall, TurnComplete
from config import Config, load as load_config
from prompt import build_system_prompt
from report import ReportService, TelegramSender

load_dotenv()

GREETING_TRIGGER = "The call just connected. Greet the caller now in Amharic."

log = logging.getLogger("hotline.web_ws")


async def handle_client(ws: websockets.ServerConnection, cfg: Config) -> None:
    system_prompt = build_system_prompt(cfg)
    async with GeminiLiveSession(cfg, system_prompt) as ai:
        await ws.send(json.dumps({"type": "ready", "sampleRate": 24000}))
        await ai.send_text(GREETING_TRIGGER)

        async def pump_ai_to_browser() -> None:
            async for ev in ai.events():
                if isinstance(ev, AudioOut):
                    await ws.send(ev.data)
                elif isinstance(ev, Interrupted):
                    await ws.send(json.dumps({"type": "interrupted"}))
                elif isinstance(ev, TurnComplete):
                    await ws.send(json.dumps({"type": "turn_complete"}))
                elif isinstance(ev, ToolCall):
                    if cfg.telegram_token and cfg.telegram_token != "demo-disabled":
                        svc = ReportService(TelegramSender(cfg.telegram_token, cfg.telegram_chat_id))
                        res = await svc.handle(ev.args)
                    else:
                        res = {"ok": True, "demo": True}
                    await ai.send_tool_response(ev.call_id, ev.name, res)
                    await ws.send(json.dumps({"type": "tool_sent"}))
                elif isinstance(ev, GoAway):
                    await ws.send(json.dumps({"type": "go_away"}))

        async def pump_browser_to_ai() -> None:
            async for msg in ws:
                if isinstance(msg, bytes):
                    await ai.send_audio(msg)
                elif isinstance(msg, str):
                    try:
                        data = json.loads(msg)
                        if data.get("type") == "text" and data.get("text"):
                            await ai.send_text(str(data["text"]))
                    except json.JSONDecodeError:
                        pass

        t1 = asyncio.create_task(pump_ai_to_browser())
        t2 = asyncio.create_task(pump_browser_to_ai())
        done, pending = await asyncio.wait({t1, t2}, return_when=asyncio.FIRST_COMPLETED)
        for task in pending:
            task.cancel()
        for task in done:
            exc = task.exception()
            if exc and not isinstance(exc, websockets.exceptions.ConnectionClosed):
                raise exc


async def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
    cfg = load_config()
    host = os.environ.get("WEB_WS_HOST", "127.0.0.1")
    port = int(os.environ.get("WEB_WS_PORT", "8765"))
    log.info("Starting Gemini Live WebSocket bridge on ws://%s:%d", host, port)
    async with websockets.serve(lambda ws: handle_client(ws, cfg), host, port, max_size=2**22):
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())
