import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useMuseAI } from '../hooks/useMuseAI';
import { htmlLang, isRtl, LANGUAGE_NAMES } from '../i18n';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../types';
import { Conversation } from './Conversation';
import { GuideMark } from './GuideMark';
import { Icon } from './icons';
import { SettingsPanel } from './SettingsPanel';
import '../styles/muse-ai.css';

type View = 'chat' | 'settings';

export interface MuseAssistantProps {
  /** `embedded` fills its container; `floating` is used inside <FloatingAssistant />. */
  variant?: 'embedded' | 'floating';
  onClose?: () => void;
  autoFocus?: boolean;
  className?: string;
  /**
   * Keeps keystrokes typed in the guide from reaching the host's own keyboard listeners
   * (movement keys of a 3D scene, page shortcuts). Escape and Tab always pass. Default true.
   */
  isolateKeyboard?: boolean;
}

/** Short codes shown on the header's language control; the list itself shows the full names. */
const LANGUAGE_CODE: Record<SupportedLanguage, string> = { fr: 'FR', en: 'EN', ar: 'AR', mey: 'HAS' };

/**
 * The one reusable assistant interface, in the museum's Guide family. Mount it inside
 * <MuseAIProvider>, either directly in a page, a panel or a popout (embedded) or through
 * <FloatingAssistant />. All instances share the provider's state. Its size comes from its
 * container; its colours from the host's `--museum-*` tokens, with the charter's values as
 * fallback.
 */
export const MuseAssistant: React.FC<MuseAssistantProps> = ({ variant = 'embedded', onClose, autoFocus, className, isolateKeyboard = true }) => {
  const ai = useMuseAI();
  const { t, language, setLanguage, theme, activity, offlineReadiness, isOnline, reportFocus } = ai;
  const [view, setView] = useState<View>('chat');

  // The host is told when focus enters or leaves the guide (a 3D museum suspends its movement
  // keys meanwhile). Closing the guide while it has focus counts as leaving it.
  const hasFocus = useRef(false);
  useEffect(
    () => () => {
      if (hasFocus.current) reportFocus(false);
    },
    [reportFocus],
  );
  const stopKeys = isolateKeyboard
    ? (event: React.KeyboardEvent) => {
        if (event.key !== 'Escape' && event.key !== 'Tab') event.stopPropagation();
      }
    : undefined;

  // Optional prop-based theming for hosts that do not expose CSS variables.
  const style = {
    ...(theme?.background && { '--muse-bg': theme.background }),
    ...(theme?.surface && { '--muse-panel': theme.surface }),
    ...(theme?.text && { '--muse-ink': theme.text }),
    ...(theme?.mutedText && { '--muse-muted': theme.mutedText }),
    ...(theme?.border && { '--muse-line': theme.border }),
    ...(theme?.radius && { '--muse-radius': theme.radius }),
    ...(theme?.fontFamily && { '--muse-font': theme.fontFamily }),
  } as CSSProperties;

  // One short offline indicator. "Available offline" is said only once it has been verified.
  const verified = offlineReadiness === 'ready' || offlineReadiness === 'ready-semantic';
  const indicator = !isOnline ? t(verified ? 'indicator.noNetwork' : 'indicator.noNetworkSession') : t(`indicator.${offlineReadiness}`);
  const busy = activity === 'listening' || activity === 'searching' || activity === 'semantic' || activity === 'cloud' || activity === 'speaking';

  return (
    <section
      className={`muse-ai muse-ai--${variant}${className ? ` ${className}` : ''}`}
      style={style}
      lang={htmlLang(language)}
      dir={isRtl(language) ? 'rtl' : 'ltr'}
      data-text-scale={ai.textScale}
      data-scheme={ai.scheme}
      aria-label={t('app.name')}
      onKeyDown={stopKeys}
      onKeyUp={stopKeys}
      onFocus={() => {
        hasFocus.current = true;
        reportFocus(true);
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        hasFocus.current = false;
        reportFocus(false);
      }}
    >
      <header className="muse-header">
        <GuideMark />
        <div className="muse-brand">
          <h2 className="muse-brand__name">{t('app.name')}</h2>
        </div>
        <div className="muse-header__tools">
          <label className="muse-lang" title={t('header.language')}>
            <Icon name="globe" size={18} />
            <span aria-hidden="true">{LANGUAGE_CODE[language]}</span>
            <select aria-label={t('header.language')} value={language} onChange={(event) => setLanguage(event.target.value as SupportedLanguage)}>
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l} value={l} lang={l === 'mey' ? 'ar' : l}>
                  {LANGUAGE_NAMES[l]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="muse-iconbtn"
            aria-pressed={view === 'settings'}
            onClick={() => setView(view === 'chat' ? 'settings' : 'chat')}
            aria-label={t('settings.open')}
            title={t('settings.open')}
          >
            <Icon name="settings" />
          </button>
          {onClose && (
            <button type="button" className="muse-iconbtn" onClick={onClose} aria-label={t('floating.close')} title={t('floating.close')}>
              <Icon name="close" />
            </button>
          )}
        </div>
      </header>

      {language === 'mey' && <p className="muse-banner">{t('hassaniya.banner')}</p>}

      <div className="muse-body">
        {view === 'settings' && (
          <button type="button" className="muse-btn muse-btn--quiet muse-btn--back" onClick={() => setView('chat')}>
            <Icon name="back" size={16} />
            <span>{t('settings.back')}</span>
          </button>
        )}
        {view === 'chat' && <Conversation autoFocus={autoFocus} />}
        {view === 'settings' && <SettingsPanel onNewConversation={() => setView('chat')} />}
      </div>

      {/* One status line under the question field, like the plate of a museum device: whether the
          guide is available offline — said only once verified — or what it is doing right now. */}
      <footer className="muse-status">
        <p className={`muse-offline${verified ? ' muse-offline--verified' : ''}${isOnline ? '' : ' muse-offline--nonetwork'}`} role="status">
          {busy ? (
            <span>{t(`activity.${activity}`)}</span>
          ) : (
            <>
              <span className="muse-offline__mark" aria-hidden="true" />
              <span>{indicator}</span>
            </>
          )}
        </p>
      </footer>
    </section>
  );
};
