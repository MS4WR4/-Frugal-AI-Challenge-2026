import { useCallback, useEffect, useRef, useState } from 'react';
import type { SupportedLanguage } from '../types';
import { canRecognizeOnDevice, isSpeechRecognitionSupported, startSpeechRecognition } from '../voice/stt';
import { isSpeechSynthesisSupported, speakText, stopSpeech } from '../voice/tts';

export type VoiceError = 'denied' | 'noSpeech' | 'network' | 'error' | null;

/**
 * Browser-native voice: speech-to-text for dictation and text-to-speech for read-aloud.
 * Nothing is recorded or stored by MUSE AI. Where the browser cannot recognise speech on the
 * device, `needsConsent` is true until the visitor explicitly agrees.
 */
export function useVoice(language: SupportedLanguage, speechConsent: boolean, rate = 1) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<VoiceError>(null);
  const [onDevice, setOnDevice] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const sttSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  useEffect(() => {
    let active = true;
    void canRecognizeOnDevice(language).then((ok) => active && setOnDevice(ok));
    return () => {
      active = false;
    };
  }, [language]);

  const stopListening = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setListening(false);
  }, []);

  const startListening = useCallback(
    (onTranscript: (text: string) => void) => {
      setError(null);
      const stop = startSpeechRecognition({
        language,
        onDevice,
        onTranscript,
        onError: (code) => {
          setError(
            code === 'not-allowed' || code === 'service-not-allowed'
              ? 'denied'
              : code === 'no-speech'
                ? 'noSpeech'
                : code === 'network'
                  ? 'network'
                  : code === 'aborted'
                    ? null
                    : 'error',
          );
        },
        onEnd: () => {
          stopRef.current = null;
          setListening(false);
        },
      });
      if (stop) {
        stopRef.current = stop;
        setListening(true);
      }
    },
    [language, onDevice],
  );

  const speak = useCallback(
    (id: string, text: string, lang: SupportedLanguage) => {
      const started = speakText({
        text,
        language: lang,
        rate,
        onEnd: () => setSpeakingId((current) => (current === id ? null : current)),
        onError: () => setSpeakingId(null),
      });
      setSpeakingId(started ? id : null);
    },
    [rate],
  );

  const stopSpeaking = useCallback(() => {
    stopSpeech();
    setSpeakingId(null);
  }, []);

  useEffect(
    () => () => {
      stopRef.current?.();
      stopSpeech();
    },
    [],
  );

  return {
    sttSupported,
    ttsSupported,
    needsConsent: sttSupported && !onDevice && !speechConsent,
    listening,
    error,
    clearError: () => setError(null),
    startListening,
    stopListening,
    speakingId,
    speak,
    stopSpeaking,
  };
}
