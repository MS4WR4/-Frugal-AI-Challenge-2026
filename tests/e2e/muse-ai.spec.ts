import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

/**
 * End-to-end checks in a real browser against the production builds:
 *   - the demo bench (http://localhost:4173, with its Service Worker);
 *   - the minimal separate integration host (http://localhost:4174, `npm run build:host`).
 * Offline is REAL: the browser context is put offline (no request can leave) and the page is
 * reloaded from the Service Worker cache before asking brand-new questions.
 *
 * The semantic test needs the embedding model served locally at /_models/ (build with
 * VITE_MUSE_MODEL_BASE_URL=/_models/ and copy the model into dist/_models). It is skipped,
 * and reported as skipped, when the model is absent.
 */
const SHOTS = process.env.MUSE_SCREENSHOTS;
const HAS_LOCAL_MODEL = existsSync('dist/_models/Xenova/multilingual-e5-small/onnx/model_quantized.onnx');
const HOST = 'http://localhost:4174';
const measurements: Record<string, unknown> = {};

const embedded = (page: Page) => page.locator('.muse-ai--embedded');
const answers = (page: Page) => embedded(page).getByRole('article');

async function ask(page: Page, question: string, inputLabel = 'Votre question') {
  const count = await answers(page).count();
  const input = embedded(page).getByRole('textbox', { name: inputLabel });
  await input.fill(question);
  await input.press('Enter');
  await expect(answers(page)).toHaveCount(count + 1);
  return answers(page).nth(count);
}

async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  // Short one-shot transitions (a step appearing, a card opening) are captured once finished.
  await page.evaluate(() =>
    Promise.race([
      Promise.all(document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))),
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]),
  );
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

async function expectNoA11yViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => `${label}: ${v.id} → ${v.nodes.map((n) => n.html.slice(0, 120)).join(' | ')}`)).toEqual([]);
}

const css = (locator: Locator, property: string) => locator.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);

const openSettings = (page: Page) => embedded(page).locator('.muse-header .muse-iconbtn').first().click();
const backToConversation = (page: Page) => embedded(page).locator('.muse-btn--back').click();
/** « Informations techniques »: the only place where engines, routing and measurements are shown. */
async function openTechnical(page: Page) {
  await openSettings(page);
  const technical = embedded(page).locator('details.muse-details--advanced');
  await technical.locator('summary').click();
  await expect(technical).toHaveAttribute('open', '');
  return technical;
}
/** Language: the compact control in the header (the settings hold the same choice). */
async function setLanguage(page: Page, code: 'fr' | 'en' | 'ar' | 'mey') {
  await embedded(page).locator('.muse-lang select').selectOption(code);
}
const action = (page: Page, name: RegExp) => embedded(page).locator('.muse-action', { hasText: name });
/** Routing decision of the latest answer, as listed in « Informations techniques ». */
async function latestDecision(page: Page) {
  const technical = await openTechnical(page);
  const text = (await technical.locator('.muse-techanswers li').first().textContent()) ?? '';
  const ms = ((await technical.locator('.muse-techanswers li').first().locator('.muse-techanswers__ms').textContent()) ?? '').replace('·', '').trim();
  await backToConversation(page);
  return { text, ms };
}
const techRow = (page: Page, name: RegExp) => embedded(page).getByRole('row', { name });

function trackExternal(page: Page, origin: string): string[] {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(origin) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url());
  });
  return external;
}

test.afterAll(() => {
  if (!process.env.MUSE_MEASUREMENTS) return;
  writeFileSync(process.env.MUSE_MEASUREMENTS, `${JSON.stringify(measurements, null, 2)}\n`);
});

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(embedded(page)).toBeVisible();
});

/* ------------------------------------------------------------------ Charter and welcome */

test('welcome: the guide, a greeting, three ways to start, one indicator — nothing technical; charter colours and font', async ({ page }) => {
  await expect(embedded(page).getByRole('heading', { name: 'Guide MUSE' })).toBeVisible();
  await expect(embedded(page).getByRole('heading', { name: 'Bonjour !' })).toBeVisible();
  await expect(embedded(page)).toContainText('Je suis MUSE, votre guide du musée. Que souhaitez-vous découvrir aujourd’hui ?');
  await expect(embedded(page).getByPlaceholder('Posez votre question…')).toBeVisible();
  await expect(embedded(page).locator('.muse-action__title')).toHaveText(['Découvrir le musée', 'Comprendre un exploit', 'Guider ma visite']);
  // The main interface holds nothing else: language, settings, three actions, microphone (if any), send.
  const controls = await embedded(page).locator('button, select, input, a').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? el.querySelector('.muse-action__title')?.textContent ?? el.textContent ?? ''));
  expect(controls.filter((name) => name !== 'Dicter la question')).toEqual(['Langue du guide', 'Réglages', 'Découvrir le musée', 'Comprendre un exploit', 'Guider ma visite', 'Envoyer']);
  await expect(embedded(page).locator('.muse-offline')).toHaveCount(1);
  await expect(embedded(page)).not.toContainText(/ECO|SMART|Gemini|ONNX|RAG|embedding|modèle|moteur|WebAssembly/i);

  // Official light tokens, inherited from the host root; Inter served locally.
  expect(await css(embedded(page), 'background-color')).toBe('rgb(247, 246, 242)');
  expect(await css(embedded(page), 'color')).toBe('rgb(27, 27, 26)');
  expect(await css(embedded(page), 'border-radius')).toBe('14px');
  expect(await css(embedded(page), 'font-family')).toContain('Inter');
  expect(await page.evaluate(() => document.fonts.check('500 16px Inter'))).toBe(true);
  expect(await css(embedded(page).locator('.muse-mark').first(), 'background-color')).toBe('rgb(27, 27, 26)');
  expect(await css(embedded(page).locator('.muse-mark').first(), 'border-radius')).toBe('8px');
  expect(await css(embedded(page).locator('.muse-input'), 'border-radius')).toBe('24px');
  // The welcome plate carries the Guide identity: ink surface, background-coloured text, panel radius.
  expect(await css(embedded(page).locator('.muse-hero'), 'background-color')).toBe('rgb(27, 27, 26)');
  expect(await css(embedded(page).locator('.muse-hero'), 'color')).toBe('rgb(247, 246, 242)');
  expect(await css(embedded(page).locator('.muse-hero'), 'border-radius')).toBe('14px');
  // Three panels (14px) with Guide-style icon frames (8px), large enough to tap.
  expect(await css(embedded(page).locator('.muse-action').first(), 'border-radius')).toBe('14px');
  expect(await css(embedded(page).locator('.muse-action__icon').first(), 'border-radius')).toBe('8px');
  expect((await embedded(page).locator('.muse-action').first().boundingBox())!.height).toBeGreaterThanOrEqual(56);
  // No gradient, glow or looping animation anywhere in the resting interface.
  const decoration = await embedded(page).evaluate((root) =>
    Array.from(root.querySelectorAll('*')).filter((el) => {
      const s = getComputedStyle(el);
      return s.backgroundImage.includes('gradient') || s.animationName !== 'none' || s.textShadow !== 'none' || s.boxShadow !== 'none' || s.backdropFilter !== 'none';
    }).length,
  );
  expect(decoration).toBe(0);
  await expectNoA11yViolations(page, 'welcome-light');
  await shot(page, 'welcome-light');
});

test('the host controls light and dark; the module follows its tokens', async ({ page }) => {
  await expect(embedded(page)).toHaveAttribute('data-scheme', 'light');
  await page.getByTestId('demo-theme').click();
  await expect(embedded(page)).toHaveAttribute('data-scheme', 'dark');
  expect(await css(embedded(page), 'background-color')).toBe('rgb(20, 20, 19)');
  expect(await css(embedded(page), 'color')).toBe('rgb(241, 240, 234)');
  await expectNoA11yViolations(page, 'welcome-dark');
  await shot(page, 'welcome-dark');
  const answer = await ask(page, 'Parle-moi des vaccins à ARN messager');
  expect(await css(answer.locator('.muse-domain').first(), 'background-color')).toBe('rgb(42, 21, 26)');
  await expectNoA11yViolations(page, 'conversation-dark');
  await shot(page, 'conversation-dark');
  // The visitor gets no competing theme setting while the museum controls it.
  await openSettings(page);
  await expect(embedded(page).getByLabel('Apparence')).toHaveCount(0);
});

test('on its own, the module offers the appearance setting and remembers it', async ({ page }) => {
  await page.goto('/?theme=module');
  await expect(embedded(page)).toHaveAttribute('data-scheme', 'auto');
  await openSettings(page);
  await embedded(page).getByLabel('Apparence').selectOption('dark');
  await expect(embedded(page)).toHaveAttribute('data-scheme', 'dark');
  await page.reload();
  await expect(embedded(page)).toHaveAttribute('data-scheme', 'dark');
});

test('the three ways to start do real work: domains, a chosen achievement, a guided visit', async ({ page }) => {
  // Understand, with no achievement in view: the guide helps the visitor choose one.
  await action(page, /Comprendre un exploit/).click();
  await expect(embedded(page).getByRole('heading', { name: 'Quel exploit souhaitez-vous que je vous explique ?' })).toBeVisible();
  await shot(page, 'understand-choose');
  const choice = embedded(page).locator('.muse-welcome button.muse-entryrow').first();
  const chosen = (await choice.locator('.muse-ref__title').textContent()) ?? '';
  await choice.click();
  await expect(answers(page).first().getByRole('heading', { name: chosen })).toBeVisible();

  await openSettings(page);
  await embedded(page).getByRole('button', { name: 'Nouvelle conversation' }).click();

  // Discover: only the domains the loaded museum has, in their official colours; then its entries.
  await action(page, /Découvrir le musée/).click();
  await expect(embedded(page).getByRole('heading', { name: 'Quel domaine souhaitez-vous découvrir ?' })).toBeFocused();
  await expect(embedded(page).locator('.muse-domainbtn__name')).toHaveText(['Technologies', 'Santé', 'Énergie', 'Transport', 'Société', 'Tout le musée']);
  const sante = embedded(page).locator('.muse-domainbtn', { hasText: 'Santé' });
  expect(await css(sante, 'border-left-color')).toBe('rgb(184, 74, 94)');
  expect(await css(sante, 'background-color')).toBe('rgb(248, 232, 235)');
  expect(await css(sante, 'color')).toBe('rgb(27, 27, 26)');
  await expectNoA11yViolations(page, 'discover-domains');
  await shot(page, 'discover-domains');
  await sante.click();
  await expect(answers(page)).toHaveCount(1);
  const list = answers(page).first();
  await expect(list.locator('.muse-domain')).toHaveText(Array(await list.locator('details.muse-card').count()).fill('Santé'));
  expect(await list.locator('details.muse-card').count()).toBeGreaterThan(2);
  // An achievement reference opens: the museum's description, its source, two ways forward.
  const card = list.locator('details.muse-card').nth(1);
  const title = (await card.locator('.muse-ref__title').textContent()) ?? '';
  await card.locator('summary').click();
  await expect(card.locator('.muse-card__text')).toBeVisible();
  await expect(card.locator('.muse-card__source')).toContainText('Source :');
  await shot(page, 'achievement-card');
  await card.getByRole('button', { name: 'Voir cet exploit' }).click();
  await expect(page.getByTestId('demo-navigation')).toContainText('onNavigate → /exhibition/medicine/');
  await expect(embedded(page).locator('.muse-navnote')).toHaveText(`Ouverture dans le musée : ${title}`);
  await card.getByRole('button', { name: 'Expliquer cet exploit' }).click();
  await expect(answers(page).nth(1).getByRole('heading', { name: title })).toBeVisible();
  // The museum now shows that achievement: from a new conversation, "Comprendre un exploit" explains it directly.
  await openSettings(page);
  await embedded(page).getByRole('button', { name: 'Nouvelle conversation' }).click();
  await action(page, /Comprendre un exploit/).click();
  await expect(answers(page).first().getByRole('heading', { name: title })).toBeVisible();

  // Guide the visit: the museum's own exhibitions as interests; the answer says why and where.
  await openSettings(page);
  await embedded(page).getByRole('button', { name: 'Nouvelle conversation' }).click();
  await action(page, /Guider ma visite/).click();
  await expect(embedded(page).getByRole('heading', { name: 'Qu’est-ce qui vous intéresse ?' })).toBeVisible();
  await shot(page, 'visit-interests');
  await embedded(page).locator('.muse-chiplist').getByRole('button', { name: 'Espace' }).click();
  const advice = answers(page).first();
  await expect(advice).toContainText('Puisque « Espace » vous intéresse');
  expect(await advice.locator('details.muse-card').count()).toBeGreaterThan(1);
  await advice.locator(':scope > .muse-actions').getByRole('button', { name: /Espace/ }).click();
  await expect(page.getByTestId('demo-navigation')).toHaveText('onNavigate → /exhibition/space');
  await shot(page, 'visit-advice');
  // The museum now shows the Espace exhibition: "I don't know yet" starts in that room.
  await openSettings(page);
  await embedded(page).getByRole('button', { name: 'Nouvelle conversation' }).click();
  await action(page, /Guider ma visite/).click();
  await embedded(page).getByRole('button', { name: 'Je ne sais pas encore' }).click();
  await expect(answers(page).first()).toContainText('Dans l’exposition « Espace », commencez par');
});

/* ------------------------------------------------------------------ Conversation */

test('an answer: short direct reply first, official domain colours, sources, few actions — nothing technical', async ({ page }) => {
  const answer = await ask(page, 'Parle-moi des vaccins à ARN messager');
  await expect(answer.getByRole('heading', { name: /ARN messager/ })).toBeVisible();
  await expect(answer.locator('.muse-ref__year').first()).toHaveText('2020');
  await expect(answer.locator('.muse-domain').first()).toHaveText('Santé');
  expect(await css(answer.locator('.muse-domain').first(), 'border-top-color')).toBe('rgb(184, 74, 94)');
  expect(await css(answer.locator('.muse-domain').first(), 'background-color')).toBe('rgb(248, 232, 235)');
  // Small text stays in ink, not in the accent colour.
  expect(await css(answer.locator('.muse-domain').first(), 'color')).toBe('rgb(27, 27, 26)');
  await expect(answer).toContainText('Exploit historique');
  expect(await css(answer.locator('.muse-ref--heading'), 'border-left-style')).toBe('solid');
  // The direct reply is one or two sentences, right under the title.
  const lead = (await answer.locator('.muse-lead').textContent()) ?? '';
  expect(lead.length).toBeLessThan(220);

  // Exactly the relevant actions, and no engine name, routing reason or timing.
  const actions = (await answer.locator(':scope > .muse-actions button').allInnerTexts()).map((text) => text.trim());
  expect(actions.filter((name) => name !== 'Écouter')).toEqual(['Voir cet exploit', 'Expliquer simplement', 'En savoir plus']);
  expect(actions.length).toBeLessThanOrEqual(4);
  await expect(answer).not.toContainText(/ECO|SMART|Gemini|moteur|modèle|\d ms/i);

  await answer.getByText(/^Sources \(/).click();
  const link = answer.getByRole('link').first();
  await expect(link).toHaveAttribute('href', /^https:\/\//);
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await answer.getByText(/^Voir aussi \(/).click();
  expect(await answer.locator('.muse-details--more details.muse-card').count()).toBeGreaterThan(0);
  await shot(page, 'conversation');

  await answer.getByRole('button', { name: 'Expliquer simplement' }).click();
  await expect(answers(page)).toHaveCount(2);
  await expect(answers(page).nth(1).getByRole('heading', { name: /ARN messager/ })).toBeVisible();
  // Only the latest answer keeps the follow-up actions.
  await expect(answers(page).nth(0).getByRole('button', { name: 'Expliquer simplement' })).toHaveCount(0);
  await answers(page).nth(1).getByRole('button', { name: 'En savoir plus' }).click();
  await expect(answers(page)).toHaveCount(3);
  await expect(answers(page).nth(2).getByRole('heading', { name: /ARN messager/ })).toBeVisible();

  await answers(page).nth(2).getByRole('button', { name: 'Voir cet exploit' }).click();
  await expect(page.getByTestId('demo-navigation')).toHaveText('onNavigate → /exhibition/medicine/ach-2020-mrna');

  const unknown = await ask(page, 'Quel temps fera-t-il demain à Nouakchott ?');
  await expect(unknown).toContainText('Hors du contenu du musée');
  await expect(unknown).toContainText('je préfère ne rien inventer');
  await expect(unknown.getByText(/^Sources/)).toHaveCount(0);
  // The engine and its reason are in « Informations techniques », for whoever asks.
  const decision = await latestDecision(page);
  expect(decision.text).toContain('Moteur ECO');
  expect(decision.text).toContain('Traitement local, sur cet appareil');
  await expectNoA11yViolations(page, 'conversation');
});

test('historical and imagined are told apart by line, point, hatching and words; 2026 is the only red', async ({ page }) => {
  const imagined = await ask(page, 'Parle-moi des micro-réseaux renouvelables de 2040');
  const heading = imagined.locator('.muse-ref--heading');
  await expect(heading).toHaveClass(/muse-ref--future-scenario/);
  expect(await css(heading, 'border-left-style')).toBe('dashed');
  expect(await css(heading, 'background-image')).toContain('repeating-linear-gradient');
  await expect(imagined).toContainText('Scénario imaginé pour 2040');
  await expect(imagined.locator('.muse-domain').first()).toHaveText('Énergie');
  await shot(page, 'imagined-reference');

  const timeline = await ask(page, 'Que s’est-il passé entre 2022 et 2030 ?');
  const marker = timeline.locator('.muse-timeref span');
  await expect(marker).toHaveText('Repère du musée : 2026');
  expect(await css(marker, 'border-top-color')).toBe('rgb(200, 30, 30)');
  expect(await css(marker, 'color')).toBe('rgb(155, 21, 21)');
  expect(await timeline.locator('.muse-tl--historical').count()).toBeGreaterThan(1);
  expect(await timeline.locator('.muse-tl--future-scenario').count()).toBeGreaterThan(0);
  // The temporal red appears nowhere else in the interface.
  const reds = await embedded(page).evaluate((root) =>
    Array.from(root.querySelectorAll('*')).filter((el) => {
      const s = getComputedStyle(el);
      return [s.color, s.borderTopColor, s.backgroundColor].some((c) => c === 'rgb(200, 30, 30)' || c === 'rgb(155, 21, 21)') && !el.closest('.muse-timeref');
    }).length,
  );
  expect(reds).toBe(0);
  await timeline.scrollIntoViewIfNeeded();
  await shot(page, 'timeline-reference');
  await expectNoA11yViolations(page, 'timeline');
});

test('conversation context: follow-ups, comparison with the previous topic, clarification', async ({ page }) => {
  await setLanguage(page, 'en');
  const first = await ask(page, 'What is CRISPR?', 'Your question');
  await expect(first.getByRole('heading', { name: /CRISPR/ })).toBeVisible();
  await ask(page, 'What is its impact?', 'Your question');
  await expect(answers(page)).toHaveCount(2);
  await expect(answers(page).nth(1)).toContainText('CRISPR');
  await ask(page, 'Tell me about AlphaFold', 'Your question');
  const compare = await ask(page, 'Compare it with the previous one', 'Your question');
  await expect(compare.locator('.muse-compare__col')).toHaveCount(2);
  await expect(compare).toContainText('CRISPR');
  await expect(compare).toContainText('AlphaFold');
  await compare.scrollIntoViewIfNeeded();
  await shot(page, 'comparison');
  await ask(page, 'What happened between 2015 and 2018?', 'Your question');
  const unclear = await ask(page, 'What is its impact?', 'Your question');
  await expect(unclear).toContainText('Clarification needed');
  await unclear.locator('button.muse-entryrow').first().click();
  await expect(answers(page)).toHaveCount(7);
  await expect(answers(page).nth(6).locator('h4.muse-ref__title')).toBeVisible();
  await expectNoA11yViolations(page, 'conversation-en');
});

test('the host says what the visitor is looking at; its questions come first', async ({ page }) => {
  await page.locator('.demo__host li button', { hasText: 'CRISPR' }).click();
  const viewing = embedded(page).getByRole('region', { name: 'Vous regardez :' });
  await expect(viewing).toContainText('CRISPR');
  await expect(viewing.locator('.muse-domain')).toHaveText('Santé');
  await expect(viewing.getByRole('button')).toHaveText(['Expliquez-moi cet exploit.', 'Pourquoi cet exploit est-il important ?', 'Quels exploits sont liés à celui-ci ?', 'Que puis-je découvrir dans ce domaine ?']);
  await expect(embedded(page).locator('.muse-action')).toHaveCount(3);
  await shot(page, 'context');
  await viewing.getByRole('button', { name: 'Pourquoi cet exploit est-il important ?' }).click();
  await expect(answers(page).first().getByRole('heading', { name: /CRISPR/ })).toBeVisible();
  // The visitor moves on in the museum: the conversation stays, one question follows them.
  await page.locator('.demo__host li button', { hasText: 'iPSC' }).click();
  await expect(answers(page)).toHaveCount(1);
  const next = embedded(page).getByRole('region', { name: 'Vous regardez :' });
  await expect(next).toContainText('iPSC');
  await expect(next.getByRole('button')).toHaveCount(1);
  await next.getByRole('button', { name: 'Expliquez-moi cet exploit.' }).click();
  await expect(answers(page).nth(1).getByRole('heading', { name: /iPSC/ })).toBeVisible();
});

test('composer: multiline with Shift+Enter, error and retry, new conversation', async ({ page }) => {
  await page.addInitScript(() => {
    // Test-only fault injection: the next text normalisation throws once when the flag is set.
    const original = String.prototype.normalize;
    String.prototype.normalize = function (this: string, ...args: Parameters<typeof original>) {
      const w = window as unknown as { museFault?: boolean };
      if (w.museFault) {
        w.museFault = false;
        throw new Error('injected fault');
      }
      return original.apply(this, args);
    } as typeof original;
  });
  await page.reload();
  const input = embedded(page).getByRole('textbox', { name: 'Votre question' });
  await expect(embedded(page).getByRole('button', { name: 'Envoyer' })).toBeDisabled();
  await input.fill('CRISPR');
  await input.press('Shift+Enter');
  await expect(answers(page)).toHaveCount(0);
  await expect(input).toHaveValue('CRISPR\n');
  await input.press('Enter');
  await expect(answers(page).first()).toContainText('CRISPR');

  await page.evaluate(() => {
    (window as unknown as { museFault?: boolean }).museFault = true;
  });
  await input.fill('Parle-moi des ondes gravitationnelles détectées par LIGO');
  await input.press('Enter');
  const alert = embedded(page).getByRole('alert');
  await expect(alert).toContainText("n'a pas pu être préparée");
  await expectNoA11yViolations(page, 'error');
  await shot(page, 'error');
  await embedded(page).getByRole('button', { name: 'Réessayer' }).click();
  await expect(alert).toHaveCount(0);
  await expect(answers(page).last()).toContainText('LIGO');

  await openSettings(page);
  await embedded(page).getByRole('button', { name: 'Nouvelle conversation' }).click();
  await expect(answers(page)).toHaveCount(0);
  await expect(embedded(page).locator('.muse-welcome')).toBeVisible();
});

/* ------------------------------------------------------------------ Languages and voice */

test('languages from the header: Arabic right-to-left and provisional Hassaniya', async ({ page }) => {
  await setLanguage(page, 'ar');
  await expect(embedded(page)).toHaveAttribute('dir', 'rtl');
  await expect(embedded(page).getByRole('heading', { level: 3 })).toHaveText('مرحباً!');
  await expect(embedded(page).locator('.muse-action__title')).toHaveText(['اكتشاف المتحف', 'فهم إنجاز', 'إرشاد زيارتي']);
  await shot(page, 'arabic-welcome');
  const answer = await ask(page, 'ما هي إنجازات الفضاء؟', 'سؤالكم');
  await expect(answer).toContainText('الفضاء');
  await expect(answer).toHaveCSS('direction', 'rtl');
  // The host page keeps its own direction.
  expect(await page.evaluate(() => document.documentElement.dir)).toBe('');
  await expectNoA11yViolations(page, 'arabic');
  await shot(page, 'arabic-rtl');

  await setLanguage(page, 'mey');
  await expect(embedded(page).locator('.muse-banner')).toContainText('تجريبي');
  const mey = await ask(page, 'شنهو لقاح حمة الناموس؟', 'سؤالكم');
  await expect(mey).toContainText('الملاريا');
  await expect(mey).toContainText('تجريبي');
  await shot(page, 'hassaniya');

  // English, and the three questions still work.
  await setLanguage(page, 'en');
  await openSettings(page);
  await embedded(page).getByRole('button', { name: 'New conversation' }).click();
  await action(page, /Guide my visit/).click();
  await embedded(page).getByRole('button', { name: 'I don’t know yet' }).click();
  await expect(answers(page).first()).toContainText('To begin, here are the museum’s first achievements, from 2006');
  // The settings hold the same language choice.
  await openSettings(page);
  await expect(embedded(page).locator('.muse-panel select').first()).toHaveValue('en');
});

test('voice: consent before speech recognition, read-aloud control', async ({ page }) => {
  const mic = embedded(page).getByRole('button', { name: 'Dicter la question' });
  if ((await mic.count()) === 0) {
    await expect(embedded(page).getByText(/dictée vocale n'est pas disponible/)).toBeAttached();
  } else {
    await mic.click();
    await expect(embedded(page).getByRole('alertdialog')).toContainText('service en ligne');
    await embedded(page).getByRole('button', { name: 'Non merci' }).click();
    await expect(embedded(page).getByRole('alertdialog')).toHaveCount(0);
  }
  const answer = await ask(page, 'CRISPR');
  const listen = answer.getByRole('button', { name: 'Écouter' });
  if ((await listen.count()) > 0) {
    await expect(listen).toBeEnabled();
    await listen.click();
    // Whatever the browser's voices, the control stays usable (it toggles or stays as it was).
    await expect(answer.locator('.muse-actions button').last()).toBeEnabled();
  }
});

/* ------------------------------------------------------------------ Settings and technical panel */

test('settings: six plain things; engines, model and measurements only under « Informations techniques »', async ({ page }) => {
  await page.goto('/?theme=module');
  await ask(page, 'CRISPR');
  await openSettings(page);
  const panel = embedded(page).locator('.muse-panel');
  await expect(panel.getByLabel('Langue')).toBeVisible();
  await expect(panel.getByLabel('Apparence')).toBeVisible();
  await expect(panel.getByRole('heading', { name: 'Assistance en ligne' })).toBeVisible();
  await expect(panel.getByRole('heading', { name: 'Contenu hors connexion' })).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Nouvelle conversation' })).toBeVisible();
  const technical = panel.locator('details.muse-details--advanced');
  await expect(technical.locator('summary')).toHaveText('Informations techniques');
  await expect(technical).not.toHaveAttribute('open', '');
  // Until it is opened, no engine, model or measurement is visible anywhere.
  await expect(panel.getByRole('radio')).toHaveCount(0);
  await expect(panel.locator('table')).toHaveCount(0);
  expect(await panel.evaluate((el) => (el as HTMLElement).innerText)).not.toMatch(/ECO|SMART|ONNX|WebAssembly|\d ms/);
  await expectNoA11yViolations(page, 'settings');
  await shot(page, 'settings');

  await technical.locator('summary').click();
  await expect(technical.getByRole('radio', { name: /Automatique \(recommandé\)/ })).toBeChecked();
  // A large download is never one tap away: size first, then an explicit confirmation.
  await technical.getByRole('button', { name: 'Activer la recherche avancée' }).click();
  await expect(technical.getByRole('alertdialog')).toContainText(/Télécharger environ \d+(,\d+)? Mo/);
  await technical.getByRole('button', { name: 'Pas maintenant' }).click();
  await expect(technical.getByRole('alertdialog')).toHaveCount(0);
  await expect(technical).toContainText('Non activée');

  await expect(technical.getByText('Défi partenaire · IA frugale')).toBeVisible();
  await expect(technical.locator('.muse-techanswers li').first()).toContainText('Moteur ECO');
  await expect(technical.locator('.muse-techanswers li').first()).toContainText('aucun modèle ni réseau nécessaire');
  await expect(techRow(page, /Questions traitées/)).toContainText('1 — ECO 1 · SMART 0 · Cloud 0');
  await expect(techRow(page, /Requêtes réseau vers l’assistance en ligne/)).toContainText('0');
  await expect(techRow(page, /Moteur utilisé/)).toContainText('Moteur ECO');
  await expect(techRow(page, /Modèle de recherche avancée/)).toContainText(/annoncé|mesuré/);
  await expect(techRow(page, /Temps de la dernière réponse/)).toContainText(/\d ms/);
  // The partner-challenge amber is used for this label only.
  expect(await css(embedded(page).locator('.muse-challenge'), 'background-color')).toBe('rgb(255, 243, 224)');
  await expectNoA11yViolations(page, 'technical');
  await technical.locator('.muse-techanswers').scrollIntoViewIfNeeded();
  await shot(page, 'technical');
});

/* ------------------------------------------------------------------ Offline */

test('real offline: reload and brand-new questions with zero external requests', async ({ page, context }) => {
  const external = trackExternal(page, 'http://localhost:4173');
  // "Available offline" is only said once the Service Worker and the cached shell are verified.
  await page.reload();
  const indicator = embedded(page).locator('.muse-offline');
  await expect(indicator).toHaveText('Disponible hors connexion', { timeout: 30_000 });
  await expect(indicator).toHaveClass(/muse-offline--verified/);

  await context.setOffline(true);
  await page.reload();
  await expect(embedded(page)).toBeVisible();
  await expect(indicator).toHaveText('Hors connexion — le guide répond', { timeout: 30_000 });
  // The locally bundled font survives the offline reload too.
  expect(await page.evaluate(() => document.fonts.check('500 16px Inter'))).toBe(true);

  // The three suggested questions and typed questions all work without network.
  await action(page, /Découvrir le musée/).click();
  await embedded(page).locator('.muse-domainbtn', { hasText: 'Tout le musée' }).click();
  await expect(answers(page)).toHaveCount(1);
  const a1 = await ask(page, 'Qui a détecté les ondes gravitationnelles ?');
  await expect(a1).toContainText('LIGO');
  const a2 = await ask(page, "Que s'est-il passé en 2019 ?");
  await expect(a2).toContainText('trou noir');
  await setLanguage(page, 'en');
  const a3 = await ask(page, 'Tell me about the Paris Agreement', 'Your question');
  await expect(a3).toContainText('2015');
  await shot(page, 'offline');

  await setLanguage(page, 'fr');
  await openSettings(page);
  const panel = embedded(page).locator('.muse-panel');
  await expect(panel).toContainText('Vous pouvez continuer à découvrir le musée sans Internet.');
  const technical = panel.locator('details.muse-details--advanced');
  await technical.locator('summary').click();
  await expect(technical).toContainText('Certaines fonctionnalités nécessitent une connexion.');
  await expect(technical.getByRole('button', { name: 'Activer la recherche avancée' })).toBeDisabled();
  await expect(techRow(page, /Questions répondues sans réseau/)).toContainText('4');
  await expect(techRow(page, /Connexion/)).toContainText('Sans réseau');
  expect(external).toEqual([]);
  measurements.offlineEcoQuestionsAnswered = 4;
  measurements.externalRequestsDuringOfflineTest = external.length;
  await context.setOffline(false);
});

test('advanced search: real WASM inference in the browser, then offline; the offline-only setting stays Eco', async ({ page, context }) => {
  test.skip(!HAS_LOCAL_MODEL, 'embedding model not available locally (dist/_models)');
  test.setTimeout(300_000);
  const external = trackExternal(page, 'http://localhost:4173');
  await page.reload();
  const indicator = embedded(page).locator('.muse-offline');
  await expect(indicator).toHaveText('Disponible hors connexion', { timeout: 30_000 });

  // Without the model, the guide answers with Eco.
  const question = 'How did engineers make seawater drinkable along dry desert coasts?';
  await ask(page, question);
  expect((await latestDecision(page)).text).toContain('Moteur ECO');

  const technical = await openTechnical(page);
  const installStarted = Date.now();
  await technical.getByRole('button', { name: 'Activer la recherche avancée' }).click();
  await expect(technical.getByRole('alertdialog')).toContainText(/Télécharger environ/);
  await technical.getByRole('button', { name: 'Télécharger', exact: true }).click();
  await expect(technical.getByText('Activée', { exact: true })).toBeVisible({ timeout: 240_000 });
  measurements.semanticInstallSecondsFromLocalServer = Math.round((Date.now() - installStarted) / 100) / 10;
  await shot(page, 'advanced-search-on');
  await backToConversation(page);

  // While the model loads and runs, the guide says it is searching — a real state, not a timer —
  // in visitor words, with no engine name.
  const input = embedded(page).getByRole('textbox', { name: 'Votre question' });
  await input.fill('Which machine smashes protons together underground near Geneva?');
  await input.press('Enter');
  await expect(embedded(page).locator('.muse-working')).toContainText('Recherche par sujet en cours…');
  await expect(indicator).toHaveText('Recherche par sujet en cours…');
  await shot(page, 'searching-by-topic');
  await expect(answers(page)).toHaveCount(2, { timeout: 60_000 });
  await expect(indicator).toHaveText('Disponible hors connexion');
  await expect(answers(page).nth(1)).not.toContainText(/SMART|ECO|moteur/i);
  expect((await latestDecision(page)).text).toContain('Moteur SMART');
  const again = await ask(page, question);
  await expect(again).toContainText('desalination', { ignoreCase: true });
  const warm = await latestDecision(page);
  expect(warm.text).toContain('Moteur SMART');
  measurements.smartLastWarmAnswer = warm.ms;

  // Off-topic stays declined even with the neural model.
  const off = await ask(page, 'What is the best pizza restaurant in Tunis?');
  await expect(off).toContainText("I'd rather not make something up");

  // Offline + reload: the model, runtime and embeddings must come from the device.
  await context.setOffline(true);
  await page.reload();
  await expect(indicator).toHaveText('Hors connexion — le guide répond', { timeout: 30_000 });
  const offline = await ask(page, 'Did a spacecraft ever deliberately crash into an asteroid to change its path?');
  await expect(offline).toContainText('DART', { timeout: 60_000 });
  expect((await latestDecision(page)).text).toContain('Moteur SMART');

  // "Guide hors connexion uniquement" is strict: with the model installed and ready, it is never run.
  const settings = await openTechnical(page);
  await settings.getByRole('radio', { name: /^Guide hors connexion uniquement/ }).check();
  await backToConversation(page);
  await ask(page, 'Did a spacecraft ever deliberately crash into an asteroid to change its path?');
  const strict = await latestDecision(page);
  expect(strict.text).toContain('Moteur ECO');
  expect(strict.text).not.toContain('SMART');

  await openTechnical(page);
  const cell = async (name: RegExp) => (await techRow(page, name).locator('td').first().innerText()).trim();
  // The real browser build (the page's user-agent string is the test profile's, not the binary's).
  measurements.browser = `Chrome ${page.context().browser()?.version() ?? 'unknown'} (headless), ${process.platform} ${process.arch}`;
  measurements.smartColdStartFromCache = await cell(/Chargement du modèle/);
  measurements.semanticPackOnDevice = await cell(/Modèle de recherche avancée/);
  measurements.storageUsed = await cell(/Stockage local utilisé/);
  await expect(techRow(page, /Disponibilité hors connexion/)).toContainText('modèle de recherche avancée inclus');
  await shot(page, 'advanced-search-offline');
  await context.setOffline(false);
  // Only same-origin requests are allowed, including the model itself (self-hosted in this test).
  expect(external).toEqual([]);
});

test.describe('online assistance gateway (simulated)', () => {
  // The page's Service Worker would bypass request interception, so it is disabled here.
  test.use({ serviceWorkers: 'block' });

  test('nothing is sent without consent; a gateway failure falls back to the local answer', async ({ page }) => {
    await page.route('**/api/ai/health', (route) => route.fulfill({ json: { ok: true, cloudConfigured: true } }));
    let generateCalls = 0;
    await page.route('**/api/ai/generate', (route) => {
      generateCalls += 1;
      return route.fulfill({ status: 502, json: { error: 'Cloud generation unavailable' } });
    });
    await page.reload();

    const technical = await openTechnical(page);
    await technical.getByRole('radio', { name: /^Assistance en ligne/ }).check();
    await backToConversation(page);
    await ask(page, 'Pourquoi CRISPR est-il important ?');
    expect(generateCalls).toBe(0);
    const refused = await latestDecision(page);
    expect(refused.text).toContain('demande votre accord');
    expect(refused.text).toContain('Traitement local');

    await openSettings(page);
    await embedded(page).getByLabel(/Autoriser l’assistance en ligne/).check();
    await backToConversation(page);
    const fallback = await ask(page, 'Pourquoi le télescope James Webb est-il important ?');
    expect(generateCalls).toBe(1);
    await expect(fallback).toContainText('James Webb');
    expect((await latestDecision(page)).text).toContain("L'assistance en ligne a échoué : assistance locale.");
  });
});

/* ------------------------------------------------------------------ Floating, motion, layout */

test('floating guide: launcher in the Guide style, focus management, shared conversation', async ({ page }) => {
  const launcher = page.getByRole('button', { name: 'Ouvrir le guide MUSE' });
  expect(await css(launcher, 'background-color')).toBe('rgb(27, 27, 26)');
  expect(await css(launcher, 'border-radius')).toBe('8px');
  expect(await css(launcher, 'box-shadow')).toBe('rgba(0, 0, 0, 0.12) 0px 4px 18px 0px');
  await launcher.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Guide MUSE' });
  await expect(dialog.getByLabel('Votre question')).toBeFocused();
  await page.keyboard.type('CRISPR');
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('article')).toContainText('CRISPR');
  // The embedded assistant shows the same conversation: one shared state.
  await expect(answers(page)).toContainText('CRISPR');
  for (let i = 0; i < 30; i++) await page.keyboard.press('Tab');
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await expectNoA11yViolations(page, 'floating');
  await shot(page, 'floating');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(launcher).toBeFocused();
});

test('reduced motion: nothing animates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await ask(page, 'CRISPR');
  await page.getByRole('button', { name: 'Ouvrir le guide MUSE' }).click();
  const running = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.muse-ai *')).filter((el) => {
      const s = getComputedStyle(el);
      return s.animationName !== 'none' || parseFloat(s.transitionDuration) > 0;
    }).length,
  );
  expect(running).toBe(0);
});

for (const [width, height] of [
  [320, 640],
  [360, 740],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const) {
  test(`responsive ${width}px: nothing overflows, targets are comfortable`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await embedded(page).scrollIntoViewIfNeeded();
    await shot(page, `welcome-${width}`);
    const answer = await ask(page, 'Compare CRISPR et les micro-réseaux renouvelables de 2040');
    await answer.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const overflowing = await embedded(page).evaluate((root) =>
      Array.from(root.querySelectorAll<HTMLElement>('.muse-msg, .muse-header, .muse-offline, .muse-composer, .muse-ref, .muse-compare__col')).filter((el) => el.scrollWidth > el.clientWidth + 1).length,
    );
    expect(overflowing).toBe(0);
    const sizes = await embedded(page)
      .locator('.muse-composer button, .muse-header button, .muse-lang, .muse-chip, .muse-btn, .muse-card > summary')
      .evaluateAll((els) => els.map((el) => Math.min(el.getBoundingClientRect().width, el.getBoundingClientRect().height)));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(40);
    // Reading size: conversation text is at least 16px.
    expect(parseFloat(await css(answer.locator('.muse-lead').first(), 'font-size'))).toBeGreaterThanOrEqual(16);
    await shot(page, `conversation-${width}`);
    if (width <= 390) {
      await expectNoA11yViolations(page, `mobile-${width}`);
      await page.getByRole('button', { name: 'Ouvrir le guide MUSE' }).click();
      // Wait for the short opening transition to finish before measuring and capturing.
      await page.getByRole('dialog').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const box = await page.getByRole('dialog').boundingBox();
      expect(box?.width).toBe(width);
      expect(box?.height).toBeCloseTo(height, 0);
      await shot(page, `floating-${width}`);
    }
  });
}

/* ------------------------------------------------------------------ Separate integration host */

test.describe('minimal separate host (own styles, own theme, 3D-style navigation)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(HOST);
    await expect(embedded(page)).toBeVisible();
  });

  test('inherits the host tokens and theme; styles leak neither in nor out', async ({ page }) => {
    const external = trackExternal(page, HOST);
    // Tokens come from the host shell (values that differ from the charter fallbacks).
    await expect(embedded(page)).toHaveAttribute('data-scheme', 'dark');
    expect(await css(embedded(page), 'background-color')).toBe('rgb(16, 20, 24)');
    expect(await css(embedded(page), 'color')).toBe('rgb(245, 245, 240)');
    expect(await css(embedded(page), 'font-family')).toContain('Trebuchet MS');
    // The host uppercases its buttons, adds paragraph margins, squares list bullets, uses content-box.
    const start = embedded(page).locator('.muse-action').first();
    expect(await css(start, 'text-transform')).toBe('none');
    expect(await css(start, 'letter-spacing')).toBe('normal');
    expect(await css(start, 'border-radius')).toBe('14px');
    expect(await css(start, 'box-sizing')).toBe('border-box');
    expect(await css(embedded(page).locator('.muse-welcome__text'), 'margin-top')).toBe('0px');
    expect(await css(embedded(page).locator('.muse-welcome__title'), 'text-transform')).toBe('none');
    expect(await css(embedded(page).locator('.muse-actionlist'), 'list-style-type')).toBe('none');
    // ...and the host is untouched by the module.
    expect(await css(page.getByTestId('host-theme'), 'text-transform')).toBe('uppercase');
    expect(await css(page.getByTestId('host-theme'), 'background-color')).toBe('rgb(250, 220, 90)');
    expect(await css(page.getByTestId('host-paragraph'), 'margin-top')).toBe('24px');
    expect(await css(page.getByTestId('host-paragraph'), 'font-family')).toContain('Georgia');
    const leaks = await page.evaluate(() => ({
      classesOutside: Array.from(document.querySelectorAll('[class*="muse-"]')).filter((el) => !el.closest('.muse-ai')).length,
      rootVariables: Array.from(document.documentElement.style).filter((name) => name.startsWith('--')).length,
      rootAttributes: document.documentElement.getAttributeNames().filter((name) => name !== 'lang'),
      bodyStyle: document.body.getAttribute('style'),
      bodyClass: document.body.className,
      serviceWorkers: navigator.serviceWorker ? 'checked-below' : 'unsupported',
    }));
    expect(leaks.classesOutside).toBe(0);
    expect(leaks.rootVariables).toBe(0);
    expect(leaks.rootAttributes).toEqual([]);
    expect(leaks.bodyStyle).toBeNull();
    expect(leaks.bodyClass).toBe('');
    // The module never registers a Service Worker in the host.
    expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
    await expectNoA11yViolations(page, 'host-dark');
    await shot(page, 'host-dark');

    await page.getByTestId('host-theme').click();
    await expect(embedded(page)).toHaveAttribute('data-scheme', 'light');
    expect(await css(embedded(page), 'background-color')).toBe('rgb(251, 250, 245)');
    expect(await css(embedded(page), 'color')).toBe('rgb(27, 27, 26)');
    await expectNoA11yViolations(page, 'host-light');
    expect(external).toEqual([]);
  });

  test('context from the host, answers in a 360px popout, and a 3D destination handed back', async ({ page }) => {
    await page.getByTestId('host-visit').click();
    const viewing = embedded(page).getByRole('region', { name: 'Vous regardez :' });
    await expect(viewing).toContainText('ARN messager');
    await expect(viewing.locator('.muse-domain')).toHaveText('Santé');
    await embedded(page).getByRole('button', { name: 'Expliquez-moi cet exploit.' }).click();
    const answer = answers(page).first();
    await expect(answer.getByRole('heading', { name: /ARN messager/ })).toBeVisible();
    expect(await embedded(page).evaluate((root) => root.scrollWidth <= root.clientWidth + 1)).toBe(true);
    await answer.locator(':scope > .muse-actions').getByRole('button', { name: 'Voir cet exploit' }).click();
    const log = JSON.parse((await page.getByTestId('host-navigation').textContent()) ?? '{}');
    expect(log).toEqual({
      route: 'ach-2020-mrna',
      target: { achievementId: 'ach-2020-mrna', exhibitionId: 'salle-medicine', domain: 'sante', year: 2020, scene: 'salle-medicine', location: { scene: 'salle-medicine', layer: 'histoire', position: expect.any(Array) } },
    });
    await shot(page, 'host-popout');

    // Floating mount at the bottom start, same conversation.
    const launcher = page.getByRole('button', { name: 'Ouvrir le guide MUSE' });
    const box = await launcher.boundingBox();
    expect(box!.x).toBeLessThan(40);
    await launcher.click();
    await expect(page.getByRole('dialog', { name: 'Guide MUSE' }).getByRole('article').first()).toContainText('ARN messager');
    // The host chose the stacking order of the overlay.
    expect(await css(page.locator('.muse-floating'), 'z-index')).toBe('40');
  });

  test('keyboard: typing in the guide never moves the host scene, and the host knows who has the keyboard', async ({ page }) => {
    const controls = page.getByTestId('host-controls');
    const moves = page.getByTestId('host-moves');
    await expect(controls).toContainText('déplacement : actif');
    // Outside the guide, the scene receives its movement keys.
    await page.getByTestId('host-theme').focus();
    await page.keyboard.press('z');
    await page.keyboard.press('ArrowUp');
    await expect(moves).toHaveText('2');
    // In the guide: the host is told, and typed keys stay inside.
    const field = embedded(page).getByRole('textbox', { name: 'Votre question' });
    await field.focus();
    await expect(controls).toContainText('déplacement : suspendu');
    await field.pressSequentially('wasd zqsd');
    await page.keyboard.press('ArrowLeft');
    await expect(field).toHaveValue('wasd zqsd');
    await expect(moves).toHaveText('2');
    // Leaving the guide gives the keyboard back to the scene.
    await page.getByTestId('host-theme').focus();
    await expect(controls).toContainText('déplacement : actif');
    await page.keyboard.press('d');
    await expect(moves).toHaveText('3');
  });
});
