import type { SupportedLanguage } from '../types';

export interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getAvailableVoices(): VoiceOption[] {
  if (!isSpeechSynthesisSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices
    .map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
      localService: v.localService,
    }))
    .sort((a, b) => Number(b.localService) - Number(a.localService));
}

export function pickBestVoiceForLanguage(
  lang: SupportedLanguage,
  preferredVoiceURI?: string,
): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  if (preferredVoiceURI) {
    const exact = voices.find((v) => v.voiceURI === preferredVoiceURI);
    if (exact) return exact;
  }

  const prefix = lang === 'mey' ? 'ar' : lang;
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  const localMatch = matching.find((v) => v.localService);
  return localMatch ?? matching[0] ?? null;
}

export function speakText(params: {
  text: string;
  language: SupportedLanguage;
  rate: number;
  preferredVoiceURI?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(params.text);
    const voice = pickBestVoiceForLanguage(params.language, params.preferredVoiceURI);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = params.language === 'en' ? 'en-US' : params.language === 'fr' ? 'fr-FR' : 'ar-SA';
    }
    utterance.rate = Math.min(1.8, Math.max(0.6, params.rate));
    utterance.onstart = () => params.onStart?.();
    utterance.onend = () => params.onEnd?.();
    utterance.onerror = () => params.onError?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    params.onError?.();
    return false;
  }
}

export function pauseSpeech(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeech(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.resume();
  }
}

export function stopSpeech(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}
