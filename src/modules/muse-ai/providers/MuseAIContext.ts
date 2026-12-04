import { createContext } from 'react';
import type { MuseAIContextValue } from '../types';

export const MuseAIContext = createContext<MuseAIContextValue | null>(null);
