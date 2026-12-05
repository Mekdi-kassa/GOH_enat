"""The AI side of the call: a small interface, and the Gemini Live implementation.

Privacy: this module never logs audio, text or tool arguments, and it does NOT
turn on input/output transcription, so no transcript is produced at all.
"""
from __future__ import annotations

import logging
from contextlib import AsyncExitStack
from dataclasses import dataclass
from typing import Any, AsyncIterator, Protocol

from config import Config
from report import REPORT_TOOL

log = logging.getLogger("hotline.ai")

INPUT_RATE = 16000   # what we send to Gemini
OUTPUT_RATE = 24000  # what Gemini sends back


# ---- events the call controller understands ---------------------------------
@dataclass
class AudioOut:
    data: bytes  # 16-bit PCM, 24 kHz, mono


@dataclass
class Interrupted:
    """The caller spoke over the assistant (barge-in): drop queued speech."""


@dataclass
class ToolCall:
    call_id: str
    name: str
    args: dict[str, Any]


@dataclass
class TurnComplete:
    pass


@dataclass
class GoAway:
    """The server will close the connection soon."""


Event = AudioOut | Interrupted | ToolCall | TurnComplete | GoAway


class AISession(Protocol):
    async def __aenter__(self) -> "AISession": ...
    async def __aexit__(self, *exc: Any) -> None: ...
    async def send_audio(self, pcm16k: bytes) -> None: ...
    async def send_text(self, text: str) -> None: ...
    async def send_tool_response(self, call_id: str, name: str, response: dict[str, Any]) -> None: ...
    def events(self) -> AsyncIterator[Event]: ...


# ---- Gemini Live -------------------------------------------------------------
def build_live_config(cfg: Config, system_prompt: str):
    """The Live API connection config, built from the SDK's own types."""
    from google.genai import types

    speech = types.SpeechConfig(
        voice_config=types.VoiceConfig(
            prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=cfg.gemini_voice)
        )
    )
    if cfg.gemini_language_code:
        speech.language_code = cfg.gemini_language_code

    return types.LiveConnectConfig(
        response_modalities=["AUDIO"],  # native audio models only support AUDIO
        system_instruction=system_prompt,
        speech_config=speech,
        tools=[types.Tool(function_declarations=[REPORT_TOOL])],
        realtime_input_config=types.RealtimeInputConfig(
            automatic_activity_detection=types.AutomaticActivityDetection(
                # A frightened caller pauses. The docs recommend 500-800 ms.
                silence_duration_ms=800,
            )
        ),
        # Lets a long call continue past the default audio-only context limit.
        context_window_compression=types.ContextWindowCompressionConfig(
            sliding_window=types.SlidingWindow()
        ),
        # Deliberately NOT set: input_audio_transcription / output_audio_transcription.
        # We never want a transcript of the call to exist.
    )


class GeminiLiveSession:
    def __init__(self, cfg: Config, system_prompt: str):
        self._cfg = cfg
        self._prompt = system_prompt
        self._stack = AsyncExitStack()
        self._session: Any = None

    async def __aenter__(self) -> "GeminiLiveSession":
        from google import genai

        keys = [k for k in (self._cfg.gemini_api_key, self._cfg.gemini_api_key_fallback) if k]
        last_exc: Exception | None = None
        for key in keys:
            try:
                client = genai.Client(api_key=key)
                cm = client.aio.live.connect(
                    model=self._cfg.gemini_model,
                    config=build_live_config(self._cfg, self._prompt),
                )
                self._session = await self._stack.enter_async_context(cm)
                return self
            except Exception as exc:  # expired/invalid/quota key -> try the next one
                last_exc = exc
        assert last_exc is not None
        raise last_exc

    async def __aexit__(self, *exc: Any) -> None:
        await self._stack.aclose()

    async def send_audio(self, pcm16k: bytes) -> None:
        from google.genai import types

        await self._session.send_realtime_input(
            audio=types.Blob(data=pcm16k, mime_type=f"audio/pcm;rate={INPUT_RATE}")
        )

    async def send_text(self, text: str) -> None:
        from google.genai import types

        await self._session.send_client_content(
            turns=types.Content(role="user", parts=[types.Part(text=text)]),
            turn_complete=True,
        )

    async def send_tool_response(self, call_id: str, name: str, response: dict[str, Any]) -> None:
        from google.genai import types

        await self._session.send_tool_response(
            function_responses=[types.FunctionResponse(id=call_id, name=name, response=response)]
        )

    async def events(self) -> AsyncIterator[Event]:
        # `receive()` ends after each model turn, so keep asking for the next.
        while True:
            async for msg in self._session.receive():
                if getattr(msg, "go_away", None) is not None:
                    yield GoAway()
                if msg.tool_call:
                    for fc in msg.tool_call.function_calls or []:
                        yield ToolCall(fc.id, fc.name, dict(fc.args or {}))
                sc = msg.server_content
                if sc is None:
                    continue
                if sc.interrupted is True:
                    yield Interrupted()
                if sc.model_turn:
                    for part in sc.model_turn.parts or []:
                        if part.inline_data and part.inline_data.data:
                            yield AudioOut(part.inline_data.data)
                if sc.turn_complete:
                    yield TurnComplete()
