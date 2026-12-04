import type { AnswerBlock, MuseumAchievement, MuseumDomainId } from '../types';

/** True when the blocks already show the cited entries themselves (no extra reference needed). */
export const blocksShowEntries = (blocks: AnswerBlock[] | undefined): boolean =>
  !!blocks?.some((b) => b.type === 'heading' || b.type === 'list' || b.type === 'timeline' || b.type === 'comparison');

/** CSS suffix of a domain: one of the five official domains, or `neutral` for anything else. */
export const domainClass = (achievement: MuseumAchievement | undefined): MuseumDomainId | 'neutral' => achievement?.domain ?? 'neutral';
