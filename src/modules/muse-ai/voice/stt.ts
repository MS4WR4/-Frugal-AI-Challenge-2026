import type { SupportedLanguage } from '../types';

interface SpeechRecognitionInstance {
  lang: string;
  processLocally?: boolean;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionResultEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

function getRecognitionConstructor(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionConstructor() !== null;
}

/**
 * True only when the browser states it can recognise this language fully on the device
 * (newer Chromium `SpeechRecognition.available`). Otherwise audio may go to an online service,
 * so the caller must obtain explicit consent first.
 */
export async function canRecognizeOnDevice(lang: SupportedLanguage): Promise<boolean> {
  const Ctor = getRecognitionConstructor() as unknown as {
    available?: (options: { langs: string[]; processLocally: boolean }) => Promise<string>;
  } | null;
  if (!Ctor?.available) return false;
  try {
    return (await Ctor.available({ langs: [mapLanguageToSpeechLocale(lang)], processLocally: true })) === 'available';
  } catch {
    return false;
  }
}

export function mapLanguageToSpeechLocale(lang: SupportedLanguage): string {
  switch (lang) {
    case 'fr':
      return 'fr-FR';
    case 'en':
      return 'en-US';
    case 'ar':
    case 'mey':
      // No browser offers a Hassaniya recogniser: Arabic is used and results are approximate.
      return 'ar-SA';
  }
}

export function startSpeechRecognition(params: {
  language: SupportedLanguage;
  /** Ask the browser to keep audio on the device (only honoured where supported). */
  onDevice?: boolean;
  onTranscript: (text: string) => void;
  onError: (code: string) => void;
  onEnd: () => void;
}): (() => void) | null {
  const Ctor = getRecognitionConstructor();
  if (!Ctor) {
    params.onError('unsupported');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = mapLanguageToSpeechLocale(params.language);
  if (params.onDevice) recognition.processLocally = true;
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    const parts: string[] = [];
    for (let i = 0; i < event.results.length; i++) {
      const result = event.results[i];
      const alt = result?.[0];
      if (alt?.transcript) {
        parts.push(alt.transcript);
      }
    }
    params.onTranscript(parts.join(' ').trim());
  };

  recognition.onerror = (event) => {
    params.onError(event.error || 'recognition-error');
  };

  recognition.onend = () => {
    params.onEnd();
  };

  try {
    recognition.start();
    return () => {
      try {
        recognition.abort();
      } catch {
        // Ignore abort errors
      }
    };
  } catch {
    params.onError('permission-or-start-error');
    return null;
  }
}
