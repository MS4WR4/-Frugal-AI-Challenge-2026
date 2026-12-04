import { ar } from './ar';
import type { TranslationKey } from './fr';

/** PROVISIONAL Hassaniya interface: Arabic strings with a few Hassaniya wordings, not yet reviewed by native speakers. */
export const mey: Record<TranslationKey, string> = {
  ...ar,
  'chat.placeholder': 'سولوني على المتحف…',
  'welcome.q.discover': 'شنهو نقدر نكتشف؟',
  'welcome.q.start': 'منين نبدا الزيارة؟',
  'indicator.ready': 'يخدم بلا إنترنت',
  'indicator.ready-semantic': 'يخدم بلا إنترنت',
  'offline.ready': 'الدليل يخدم بلا إنترنت.',
  'offline.ready-semantic': 'الدليل يخدم بلا إنترنت.',
  'status.offline': 'ما كاين شبكة',
  'hassaniya.banner': 'دعم الحسانية تجريبي: قاموس محدود يربط كلمات حسانية بمفاهيم المتحف، ولم يراجعه متحدثون أصليون بعد. الواجهة والإجابات تعتمد العربية عند الحاجة.',
};
