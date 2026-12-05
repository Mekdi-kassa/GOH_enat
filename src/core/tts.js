let currentAudio = null;
let currentAudioUrl = null;

export function isSpeechSupported() {
  return typeof window !== 'undefined';
}

export function stopSpeech() {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudio = null;
  }
  if (currentAudioUrl) {
    URL.revokeObjectURL(currentAudioUrl);
    currentAudioUrl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakText(text, lang = 'en', onEnd, voice = 'Kore') {
  if (typeof window === 'undefined' || !text) return false;
  stopSpeech();

  const hasEthiopic = /[\u1200-\u137F]/.test(text);
  const useGeminiTts = lang === 'am' || hasEthiopic || navigator.onLine;

  if (useGeminiTts && navigator.onLine) {
    try {
      const res = await fetch('/api/gemini-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 600), voice }),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        currentAudioUrl = url;
        const audio = new Audio(url);
        currentAudio = audio;
        audio.onended = () => {
          stopSpeech();
          if (onEnd) onEnd();
        };
        audio.onerror = () => {
          stopSpeech();
          if (onEnd) onEnd();
        };
        await audio.play();
        return true;
      }
    } catch {
      // Fall back to Web Speech API if offline or blocked
    }
  }

  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'am' ? 'am-ET' : lang === 'om' ? 'om-ET' : lang === 'ti' ? 'ti-ET' : 'en-US';
    utter.rate = 0.95;
    if (onEnd) {
      utter.onend = onEnd;
      utter.onerror = onEnd;
    }
    window.speechSynthesis.speak(utter);
    return true;
  }

  if (onEnd) onEnd();
  return false;
}
