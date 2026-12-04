import { pickText } from '../../../adapters/museumAdapter';
import type { AnswerBlock, AnswerEntryRef, MuseumAchievement, SupportedLanguage } from '../../../types';
import { tpl } from './templates';

export const statusLabel = (ach: MuseumAchievement, lang: SupportedLanguage): string =>
  tpl(lang, ach.status === 'future-scenario' ? 'future' : 'historical');

export function entryRef(ach: MuseumAchievement, lang: SupportedLanguage, text?: string): AnswerEntryRef {
  return { id: ach.id, year: ach.year, title: pickText(ach.title, lang), status: ach.status, text };
}

const refLine = (ref: AnswerEntryRef, lang: SupportedLanguage): string =>
  `• ${ref.year} — ${ref.title} [${tpl(lang, ref.status === 'future-scenario' ? 'future' : 'historical')}]${ref.text ? `\n  ${ref.text}` : ''}`;

/**
 * Plain-text rendering of an answer. Used for read-aloud, copy, storage and tests, and as the
 * accessible fallback of the richer on-screen rendering of the same blocks.
 */
export function blocksToText(blocks: AnswerBlock[], lang: SupportedLanguage): string {
  const parts: string[] = [];
  for (const block of blocks) {
    switch (block.type) {
      case 'lead':
      case 'note':
        parts.push(block.text);
        break;
      case 'heading':
        parts.push(`${block.entry.title} (${block.entry.year}) — ${tpl(lang, block.entry.status === 'future-scenario' ? 'future' : 'historical')}`);
        break;
      case 'text':
        parts.push(block.label ? `${block.label} : ${block.text}` : block.text);
        break;
      case 'list':
      case 'timeline':
        parts.push(`${block.title ? `${block.title}\n\n` : ''}${block.items.map((item) => refLine(item, lang)).join('\n')}`);
        break;
      case 'comparison': {
        const columns = block.columns.map((c) => {
          const impact = c.impact ? `\n  ${block.rowLabels.impact} : ${c.impact}` : '';
          return `${refLine({ ...c.entry, text: c.summary }, lang)}\n  ${block.rowLabels.theme} : ${c.category}${impact}`;
        });
        parts.push(`${columns.join('\n\n')}${block.notes.length ? `\n\n${block.notes.map((n) => `→ ${n}`).join('\n')}` : ''}`);
        break;
      }
    }
  }
  return parts.filter(Boolean).join('\n\n');
}
