import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { isSafeHttpUrl, pickText } from '../adapters/museumAdapter';
import { tpl } from '../core/engines/eco/templates';
import { normalizeForSearch } from '../core/nlp/normalize';
import { useMuseAI } from '../hooks/useMuseAI';
import { useVoice } from '../hooks/useVoice';
import { htmlLang, isRtl } from '../i18n';
import { MUSEUM_DOMAINS, type AnswerEntryRef, type ChatMessage, type MuseumAchievement, type SupportedLanguage } from '../types';
import { AnswerBlocks, EntryReference } from './AnswerBlocks';
import { blocksShowEntries } from './answerHelpers';
import { Icon } from './icons';

const toRef = (a: MuseumAchievement, language: SupportedLanguage): AnswerEntryRef => ({
  id: a.id,
  year: a.year,
  title: pickText(a.title, language),
  status: a.status,
});

const AssistantMessage: React.FC<{
  message: ChatMessage;
  isLast: boolean;
  voice: ReturnType<typeof useVoice>;
}> = ({ message, isLast, voice }) => {
  const { t, ask, retry, navigate, canNavigate, isProcessing } = useMuseAI();
  const speaking = voice.speakingId === message.id;
  const outcome = message.outcome && message.outcome !== 'supported' ? message.outcome : null;
  const single = message.cited?.length === 1 ? message.cited[0] : undefined;

  if (message.isError) {
    return (
      <article className="muse-msg muse-msg--assistant muse-msg--error" lang={htmlLang(message.language)} dir={isRtl(message.language) ? 'rtl' : 'ltr'} aria-label={t('chat.assistant')}>
        <p className="muse-msg__text" role="alert">
          {message.content}
        </p>
        {isLast && (
          <button type="button" className="muse-btn" disabled={isProcessing} onClick={retry}>
            <Icon name="retry" size={16} />
            <span>{t('chat.retry')}</span>
          </button>
        )}
      </article>
    );
  }

  // Few actions, only the relevant ones. About one achievement: see it, simpler, more.
  // A list is its own menu (each entry can be selected). Otherwise: two ways to carry on.
  const hasRows = message.blocks?.some((b) => b.type === 'list' || b.type === 'timeline');
  const destinations = canNavigate ? (message.navigation ?? []) : [];
  const destination = single ? destinations.find((action) => action.achievementId === single.id) : destinations.find((action) => !action.achievementId);
  const suggestions = isLast && !single && !hasRows ? (message.suggestions ?? []).slice(0, 2) : [];
  const about = single ? { achievementId: single.id } : undefined;

  return (
    <article className="muse-msg muse-msg--assistant" lang={htmlLang(message.language)} dir={isRtl(message.language) ? 'rtl' : 'ltr'} aria-label={t('chat.assistant')}>
      {(outcome || message.engine === 'cloud') && (
        <p className="muse-msg__from">
          {outcome && <span className={`muse-outcome muse-outcome--${outcome}`}>{t(`outcome.${outcome}`)}</span>}
          {message.engine === 'cloud' && <span className="muse-outcome">{t('engine.cloud')}</span>}
        </p>
      )}

      {message.blocks?.length ? (
        <AnswerBlocks blocks={message.blocks} language={message.language} />
      ) : (
        <p className="muse-msg__text">{message.content}</p>
      )}

      {message.cited && message.cited.length > 0 && !blocksShowEntries(message.blocks) && (
        <ul className="muse-entrylist" aria-label={t('chat.sources')}>
          {message.cited.map((entry) => (
            <li key={entry.id} className="muse-entryrow muse-entryrow--static">
              <EntryReference entry={entry} />
            </li>
          ))}
        </ul>
      )}

      {message.sources && message.sources.length > 0 && (
        <details className="muse-details">
          <summary>
            {t('chat.sources')} ({message.sources.length})
          </summary>
          <ul className="muse-sources">
            {message.sources.map((source) => (
              <li key={source.id} className="muse-source">
                <span className="muse-source__label">{source.label}</span>
                {(source.organization || source.year) && (
                  <span className="muse-source__meta">{[source.organization, source.year].filter(Boolean).join(', ')}</span>
                )}
                {isSafeHttpUrl(source.url) && (
                  <a className="muse-source__link" href={source.url} target="_blank" rel="noopener noreferrer">
                    {t('chat.openSource')}
                    <span className="muse-sr"> : {source.label}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="muse-actions" role="group" aria-label={t('chat.suggestions')}>
        {destination && (
          <button type="button" className="muse-chip" onClick={() => navigate(destination)}>
            <Icon name="open" size={16} />
            <span>{single ? t('action.view') : destination.label}</span>
          </button>
        )}
        {isLast && about && (
          <>
            <button type="button" className="muse-chip" disabled={isProcessing} onClick={() => void ask(tpl(message.language, 'sugSimpler'), { ...about, detailLevel: 'simple' })}>
              {tpl(message.language, 'sugSimpler')}
            </button>
            <button type="button" className="muse-chip" disabled={isProcessing} onClick={() => void ask(tpl(message.language, 'sugDetail'), { ...about, detailLevel: 'advanced' })}>
              {tpl(message.language, 'sugDetail')}
            </button>
          </>
        )}
        {suggestions.map((s) => (
          <button key={s} type="button" className="muse-chip" disabled={isProcessing} onClick={() => void ask(s)}>
            {s}
          </button>
        ))}
        {voice.ttsSupported && (
          <button
            type="button"
            className="muse-chip muse-chip--quiet"
            aria-pressed={speaking}
            onClick={() => (speaking ? voice.stopSpeaking() : voice.speak(message.id, message.content, message.language))}
          >
            <Icon name={speaking ? 'stop' : 'speaker'} size={16} />
            <span>{t(speaking ? 'action.stopRead' : 'action.read')}</span>
          </button>
        )}
      </div>
    </article>
  );
};

type GuideStep = 'discover' | 'understand' | 'visit';

/**
 * Welcome: a greeting and three ways to start. None of them is a canned reply — each ends in a
 * question handed to the engine, and every option shown comes from the loaded museum knowledge:
 *  - "Discover the museum": the official domains that really have entries, then their entries;
 *  - "Understand an achievement": the entry the host says the visitor is looking at, or a choice
 *    among real entries;
 *  - "Guide my visit": the museum's own exhibitions as interests, or free text in the field.
 */
const Welcome: React.FC<{ here?: MuseumAchievement }> = ({ here }) => {
  const { t, language, ask, knowledge, context, welcome, categoryLabel } = useMuseAI();
  const [step, setStep] = useState<GuideStep | null>(null);
  const [cameFrom, setCameFrom] = useState<GuideStep | null>(null);
  const [catalogueQuery, setCatalogueQuery] = useState('');
  const [showCatalogue, setShowCatalogue] = useState(false);
  const catalogueId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Keyboard and screen-reader users follow the step: focus goes to its question, then back to
  // the action that opened it.
  useEffect(() => {
    const target = step ? '.muse-welcome__question' : cameFrom ? `[data-action="${cameFrom}"]` : null;
    if (target) rootRef.current?.querySelector<HTMLElement>(target)?.focus();
  }, [step, cameFrom]);
  const open = (next: GuideStep) => setStep(next);
  const close = () => {
    setCameFrom(step);
    setStep(null);
  };

  // Only the domains the loaded knowledge really contains, with their number of entries.
  const domains = useMemo(
    () => MUSEUM_DOMAINS.map((id) => ({ id, count: knowledge.achievements.filter((a) => a.domain === id).length })).filter((d) => d.count > 0),
    [knowledge],
  );
  // The museum's own exhibitions that hold entries: the interests a visitor can pick.
  const interests = useMemo(
    () => knowledge.exhibitions.filter((e) => knowledge.achievements.some((a) => a.exhibitionId === e.id)).slice(0, 8),
    [knowledge],
  );
  // A short, real selection — the current room first, then spread over the years.
  const candidates = useMemo(() => {
    const all = knowledge.achievements;
    const local = all.filter((a) => (context.currentExhibitionId && a.exhibitionId === context.currentExhibitionId) || (context.currentDomain && a.domain === context.currentDomain));
    const size = Math.max(1, Math.floor(all.length / 5));
    const spread = all.filter((_, index) => index % size === Math.floor(size / 2));
    return [...new Set([...local, ...spread])].slice(0, 5);
  }, [knowledge, context.currentExhibitionId, context.currentDomain]);
  const matchingAchievements = useMemo(() => {
    const query = normalizeForSearch(catalogueQuery);
    if (!query) return showCatalogue ? knowledge.achievements : candidates;
    return knowledge.achievements.filter((achievement) =>
      normalizeForSearch(`${achievement.year} ${pickText(achievement.title, language)} ${pickText(achievement.simpleDescription, language)}`).includes(query),
    );
  }, [catalogueQuery, showCatalogue, knowledge, candidates, language]);

  const back = (
    <button type="button" className="muse-btn muse-btn--quiet muse-step__back" onClick={close}>
      <Icon name="back" size={16} />
      <span>{t('picker.back')}</span>
    </button>
  );

  if (step === 'discover') {
    return (
      <div className="muse-welcome muse-step" ref={rootRef}>
        <h3 className="muse-welcome__question" tabIndex={-1}>
          {t('guide.discover.title')}
        </h3>
        <ul className="muse-domainlist">
          {domains.map((d) => (
            <li key={d.id}>
              <button type="button" className={`muse-domainbtn muse-domain--${d.id}`} onClick={() => void ask(t('guide.discover.ask', { domain: t(`domain.${d.id}`) }), { domain: d.id })}>
                <span className="muse-domainbtn__name">{t(`domain.${d.id}`)}</span>
                <span className="muse-domainbtn__count">{t('guide.discover.count', { count: d.count })}</span>
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="muse-domainbtn muse-domain--neutral" onClick={() => void ask(t('welcome.q.discover'))}>
              <span className="muse-domainbtn__name">{t('guide.discover.all')}</span>
              <span className="muse-domainbtn__count">{t('guide.discover.count', { count: knowledge.achievements.length })}</span>
            </button>
          </li>
        </ul>
        {back}
      </div>
    );
  }

  if (step === 'understand') {
    return (
      <div className="muse-welcome muse-step" ref={rootRef}>
        <h3 className="muse-welcome__question" tabIndex={-1}>
          {t('picker.understand')}
        </h3>
        <label className="muse-catalogue__label" htmlFor={catalogueId}>{t('picker.search')}</label>
        <input
          id={catalogueId}
          className="muse-catalogue__search"
          type="search"
          value={catalogueQuery}
          onChange={(event) => setCatalogueQuery(event.target.value)}
          placeholder={t('picker.searchPlaceholder')}
          autoComplete="off"
        />
        <p className="muse-catalogue__count" role="status">
          {t('picker.count', { count: matchingAchievements.length })}
        </p>
        <ul className="muse-entrylist muse-entrylist--panel muse-catalogue__list">
          {matchingAchievements.map((a) => (
            <li key={a.id}>
              <button type="button" className="muse-entryrow" onClick={() => void ask(t('welcome.q.explain'), { achievementId: a.id })}>
                <EntryReference entry={toRef(a, language)} />
              </button>
            </li>
          ))}
        </ul>
        {matchingAchievements.length === 0 && <p className="muse-step__hint">{t('picker.noResults')}</p>}
        {!catalogueQuery && knowledge.achievements.length > candidates.length && (
          <button type="button" className="muse-btn muse-btn--quiet" aria-expanded={showCatalogue} onClick={() => setShowCatalogue(!showCatalogue)}>
            {t(showCatalogue ? 'picker.showLess' : 'picker.showAll')}
          </button>
        )}
        {back}
      </div>
    );
  }

  if (step === 'visit') {
    return (
      <div className="muse-welcome muse-step" ref={rootRef}>
        <h3 className="muse-welcome__question" tabIndex={-1}>
          {t('guide.visit.title')}
        </h3>
        <ul className="muse-chiplist">
          {interests.map((e) => (
            <li key={e.id}>
              <button type="button" className="muse-chip" onClick={() => void ask(t('guide.visit.ask', { category: categoryLabel(e.id) }), { exhibitionId: e.id })}>
                {categoryLabel(e.id)}
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="muse-chip muse-chip--dashed" onClick={() => void ask(t('welcome.q.start'))}>
              {t('guide.visit.start')}
            </button>
          </li>
        </ul>
        <p className="muse-step__hint">{t('guide.visit.hint')}</p>
        {back}
      </div>
    );
  }

  const actions: Array<{ id: GuideStep; icon: string; run: () => void }> = [
    // Without domain metadata there is nothing to choose: ask for the overview straight away.
    { id: 'discover', icon: 'compass', run: () => (domains.length > 0 ? open('discover') : void ask(t('welcome.q.discover'))) },
    { id: 'understand', icon: 'book', run: () => (here ? void ask(t('welcome.q.explain'), { achievementId: here.id }) : open('understand')) },
    { id: 'visit', icon: 'route', run: () => (interests.length > 0 ? open('visit') : void ask(t('welcome.q.start'))) },
  ];

  return (
    <div className="muse-welcome" ref={rootRef}>
      {/* The welcome plate: the Guide identity (ink surface, background-coloured text). */}
      <div className="muse-hero">
        <h3 className="muse-welcome__title">{(welcome?.title && pickText(welcome.title, language)) || t('welcome.title')}</h3>
        <p className="muse-welcome__text">{(welcome?.text && pickText(welcome.text, language)) || t('welcome.text')}</p>
      </div>

      {here && (
        <section className="muse-context" aria-label={t('context.viewing')}>
          <p className="muse-context__label">{t('context.viewing')}</p>
          <EntryReference entry={toRef(here, language)} />
          <ul className="muse-chiplist">
            {(['welcome.q.explain', 'context.q.why', 'context.q.related'] as const).map((key) => (
              <li key={key}>
                <button type="button" className="muse-chip" onClick={() => void ask(t(key), { achievementId: here.id })}>
                  {t(key)}
                </button>
              </li>
            ))}
            {here.domain && (
              <li>
                <button type="button" className="muse-chip" onClick={() => void ask(t('guide.discover.ask', { domain: t(`domain.${here.domain}`) }), { domain: here.domain })}>
                  {t('context.q.domain')}
                </button>
              </li>
            )}
          </ul>
        </section>
      )}

      <ul className="muse-actionlist" aria-label={t('welcome.actions')}>
        {actions.map((action) => (
          <li key={action.id}>
            <button
              type="button"
              className="muse-action"
              data-action={action.id}
              onClick={action.run}
            >
              <span className="muse-action__icon">
                <Icon name={action.icon} size={22} />
              </span>
              <span className="muse-action__text">
                <span className="muse-action__title">{t(`welcome.act.${action.id}`)}</span>
                <span className="muse-action__desc">{t(`welcome.act.${action.id}.desc`)}</span>
              </span>
              <span className="muse-action__go">
                <Icon name="forward" size={18} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** During a conversation: the entry the visitor has just walked to, with one question about it. */
const ContextStrip: React.FC<{ here: MuseumAchievement }> = ({ here }) => {
  const { t, language, ask, isProcessing } = useMuseAI();
  return (
    <section className="muse-context muse-context--inline" aria-label={t('context.viewing')}>
      <p className="muse-context__label">
        {t('context.viewing')} <strong>{pickText(here.title, language)}</strong>
      </p>
      <button type="button" className="muse-chip" disabled={isProcessing} onClick={() => void ask(t('welcome.q.explain'), { achievementId: here.id })}>
        {t('welcome.q.explain')}
      </button>
    </section>
  );
};

/** Conversation view: welcome, messages, follow-ups and the question composer. */
export const Conversation: React.FC<{ autoFocus?: boolean }> = ({ autoFocus = false }) => {
  const { t, language, messages, isProcessing, activity, setVoiceActivity, ask, cancel, clearConversation, knowledge, context, privacy, updatePrivacy, voiceRate, lastNavigation } = useMuseAI();
  const voice = useVoice(language, privacy.speechConsent, voiceRate === 'slow' ? 0.8 : 1);
  const [input, setInput] = useState('');
  const [askConsent, setAskConsent] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  const inputId = useId();

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  // A new answer is shown from its question downwards, so that a long answer starts at its top.
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const questions = log.querySelectorAll<HTMLElement>('.muse-msg--user');
    const lastQuestion = questions[questions.length - 1];
    if (!lastQuestion) log.scrollTop = 0; // welcome: start at the top
    else log.scrollTop = isProcessing ? log.scrollHeight : Math.max(0, lastQuestion.offsetTop - 12);
  }, [messages.length, isProcessing]);

  // The status line reflects what the voice controls are really doing.
  const voiceState = voice.listening ? 'listening' : voice.speakingId ? 'speaking' : null;
  useEffect(() => {
    setVoiceActivity(voiceState);
    return () => setVoiceActivity(null);
  }, [voiceState, setVoiceActivity]);

  // The question field grows with its content, up to a few lines.
  useEffect(() => {
    const field = inputRef.current;
    if (!field) return;
    field.style.height = 'auto';
    if (field.scrollHeight > 0) field.style.height = `${Math.min(field.scrollHeight, 132)}px`;
  }, [input]);

  const submit = () => {
    const question = input.trim();
    if (!question || isProcessing) return;
    voice.stopListening();
    setInput('');
    void ask(question);
  };

  const toggleMic = () => {
    if (voice.listening) return voice.stopListening();
    if (voice.needsConsent) return setAskConsent(true);
    // The transcript only fills the input: the visitor can correct it before sending.
    voice.startListening(setInput);
  };

  const here = context.currentAchievementId ? knowledge.byId.get(context.currentAchievementId) : undefined;
  const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
  const lastAbout = lastAssistant?.cited?.length === 1 ? lastAssistant.cited[0]?.id : undefined;
  const voiceMessage = voice.error ? t(`voice.${voice.error}`) : voice.listening ? t('voice.listening') : '';

  return (
    <div className="muse-conversation">
      {messages.length > 0 && !isProcessing && (
        <div className="muse-conversation__return">
          <button type="button" className="muse-btn muse-btn--quiet" onClick={() => void clearConversation()}>
            <Icon name="back" size={16} />
            <span>{t('chat.new')}</span>
          </button>
        </div>
      )}
      <div className="muse-log" ref={logRef} role="log" aria-live="polite" aria-relevant="additions" tabIndex={0} aria-label={t('chat.assistant')}>
        {messages.length === 0 ? (
          <Welcome here={here} />
        ) : (
          messages.map((message) =>
            message.role === 'user' ? (
              <p key={message.id} className="muse-msg muse-msg--user" dir="auto">
                <span className="muse-sr">{t('chat.you')} : </span>
                {message.content}
              </p>
            ) : (
              <AssistantMessage key={message.id} message={message} isLast={message.id === lastAssistant?.id} voice={voice} />
            ),
          )
        )}
        {isProcessing && (
          <p className="muse-working" role="status">
            <span className="muse-working__dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>{t(`activity.${activity === 'semantic' || activity === 'cloud' ? activity : 'searching'}`)}</span>
          </p>
        )}
      </div>

      {messages.length > 0 && here && here.id !== lastAbout && !isProcessing && <ContextStrip here={here} />}

      {/* After "Voir cet exploit": a short confirmation that the museum was asked to show it. */}
      {lastNavigation && (
        <p className="muse-navnote" role="status">
          <Icon name="open" size={16} />
          <span>{t('nav.confirm', { title: lastNavigation.label })}</span>
        </p>
      )}

      {askConsent && (
        <div className="muse-consent" role="alertdialog" aria-labelledby={`${inputId}-ct`} aria-describedby={`${inputId}-cd`}>
          <h3 id={`${inputId}-ct`}>{t('voice.consentTitle')}</h3>
          <p id={`${inputId}-cd`}>{t('voice.consentText')}</p>
          <div className="muse-row">
            <button
              type="button"
              className="muse-btn muse-btn--primary"
              autoFocus
              onClick={() => {
                updatePrivacy({ speechConsent: true });
                setAskConsent(false);
                voice.startListening(setInput);
              }}
            >
              {t('voice.consentAccept')}
            </button>
            <button type="button" className="muse-btn" onClick={() => setAskConsent(false)}>
              {t('voice.consentDecline')}
            </button>
          </div>
        </div>
      )}

      <p className={`muse-voice-status${voice.error ? ' muse-voice-status--error' : ''}`} role="status">
        {voiceMessage}
      </p>

      <form
        className={`muse-composer${voice.listening ? ' muse-composer--listening' : ''}`}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="muse-sr" htmlFor={inputId}>
          {t('chat.inputLabel')}
        </label>
        {/* Speak, write, send: three controls in reading order. */}
        {voice.sttSupported ? (
          <button
            type="button"
            className={`muse-iconbtn muse-mic${voice.listening ? ' muse-iconbtn--live' : ''}`}
            aria-pressed={voice.listening}
            onClick={toggleMic}
            aria-label={t(voice.listening ? 'voice.stop' : 'voice.start')}
            title={t(voice.listening ? 'voice.stop' : 'voice.start')}
          >
            <Icon name={voice.listening ? 'stop' : 'mic'} size={20} />
          </button>
        ) : (
          <span className="muse-sr">{t('voice.unsupported')}</span>
        )}
        <textarea
          id={inputId}
          ref={inputRef}
          className="muse-input"
          rows={1}
          maxLength={500}
          dir="auto"
          enterKeyHint="send"
          value={input}
          placeholder={t('chat.placeholder')}
          aria-describedby={`${inputId}-hint`}
          onChange={(e) => {
            setInput(e.target.value);
            if (voice.error) voice.clearError();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <div className="muse-composer__tools">
          {isProcessing ? (
            <button type="button" className="muse-btn" onClick={cancel}>
              <Icon name="stop" size={16} />
              <span>{t('chat.cancel')}</span>
            </button>
          ) : (
            <button type="submit" className="muse-send" disabled={!input.trim()} aria-label={t('chat.send')} title={t('chat.send')}>
              <Icon name="send" size={20} />
            </button>
          )}
        </div>
      </form>
      <p id={`${inputId}-hint`} className="muse-sr">
        {t('chat.hint')}
      </p>
    </div>
  );
};
