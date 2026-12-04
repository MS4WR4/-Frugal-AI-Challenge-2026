import { useContext } from 'react';
import { MuseAIContext } from '../providers/MuseAIContext';
import type { MuseAIContextValue } from '../types';

export function useMuseAI(): MuseAIContextValue {
  const ctx = useContext(MuseAIContext);
  if (!ctx) {
    throw new Error('useMuseAI must be used inside a <MuseAIProvider>');
  }
  return ctx;
}
