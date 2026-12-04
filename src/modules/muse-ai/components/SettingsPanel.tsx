import React, { useId, useState } from 'react';
import { useMuseAI } from '../hooks/useMuseAI';
import { LANGUAGE_NAMES, formatBytes } from '../i18n';
import { readDeviceMemoryGB } from '../monitoring/metricsStore';
import { isSpeechRecognitionSupported } from '../voice/stt';
import { isSpeechSynthesisSupported } from '../voice/tts';
import { SUPPORTED_LANGUAGES, type DetailLevel, type EngineMode, type SchemePreference, type SupportedLanguage, type TextScale, type VoiceRate } from '../types';
import { TechnicalPanel } from './TechnicalPanel';

const MODES: EngineMode[] = ['auto', 'eco', 'smart', 'cloud'];
const DETAILS: DetailLevel[] = ['simple', 'standard', 'advanced'];
const SCALES: TextScale[] = ['md', 'lg', 'xl'];
const SCHEMES: SchemePreference[] = ['auto', 'light', 'dark'];

/**
 * Settings, in the order a visitor needs them: language, appearance, reading comfort, online
 * assistance, offline content, new conversation. Everything about engines, the optional model
 * and measurements stays folded under « Informations techniques » until it is asked for.
 */
export const SettingsPanel: React.FC<{ onNewConversation: () => void }> = ({ onNewConversation }) => {
  const ai = useMuseAI();
  const { t, language, semanticPack: pack } = ai;
  const [cleared, setCleared] = useState(false);
  const [confirmDownload, setConfirmDownload] = useState(false);
  const [technicalOpen, setTechnicalOpen] = useState(false);
  const id = useId();
  const deviceMemory = readDeviceMemoryGB();
  const lowEnd = deviceMemory !== null && deviceMemory <= 2;
  const canSpeak = isSpeechSynthesisSupported();
  const canDictate = isSpeechRecognitionSupported();
  const verified = ai.offlineReadiness === 'ready' || ai.offlineReadiness === 'ready-semantic';

  return (
    <div className="muse-panel">
      <h3 className="muse-panel__title">{t('settings.title')}</h3>

      <div className="muse-field">
        <label htmlFor={`${id}-lang`}>{t('settings.language')}</label>
        <select id={`${id}-lang`} className="muse-select" value={language} onChange={(e) => ai.setLanguage(e.target.value as SupportedLanguage)}>
          {SUPPORTED_LANGUAGES.map((l) => (
            <option key={l} value={l} lang={l === 'mey' ? 'ar' : l}>
              {LANGUAGE_NAMES[l]}
            </option>
          ))}
        </select>
      </div>

      {/* The museum's theme wins: the choice is offered only when the host does not control it. */}
      {!ai.schemeControlledByHost && (
        <div className="muse-field">
          <label htmlFor={`${id}-scheme`}>{t('settings.theme')}</label>
          <select id={`${id}-scheme`} className="muse-select" value={ai.scheme} onChange={(e) => ai.setScheme(e.target.value as SchemePreference)}>
            {SCHEMES.map((s) => (
              <option key={s} value={s}>
                {t(`theme.${s}`)}
              </option>
            ))}
          </select>
        </div>
      )}

      <section className="muse-section" aria-labelledby={`${id}-comfort`}>
        <h4 id={`${id}-comfort`}>{t('settings.comfort')}</h4>
        <div className="muse-field">
          <label htmlFor={`${id}-scale`}>{t('settings.textSize')}</label>
          <select id={`${id}-scale`} className="muse-select" value={ai.textScale} onChange={(e) => ai.setTextScale(e.target.value as TextScale)}>
            {SCALES.map((s) => (
              <option key={s} value={s}>
                {t(`textSize.${s}`)}
              </option>
            ))}
          </select>
        </div>
        {canSpeak && (
          <div className="muse-field">
            <label htmlFor={`${id}-rate`}>{t('voice.rate')}</label>
            <select id={`${id}-rate`} className="muse-select" value={ai.voiceRate} onChange={(e) => ai.setVoiceRate(e.target.value as VoiceRate)}>
              <option value="normal">{t('voice.rate.normal')}</option>
              <option value="slow">{t('voice.rate.slow')}</option>
            </select>
          </div>
        )}
      </section>

      <section className="muse-section" aria-labelledby={`${id}-online`}>
        <h4 id={`${id}-online`}>{t('settings.online')}</h4>
        <p className="muse-muted">{t('privacy.local')}</p>
        {ai.cloudEnabled && (
          <label className="muse-check">
            <input type="checkbox" checked={ai.privacy.cloudConsent} onChange={(e) => ai.updatePrivacy({ cloudConsent: e.target.checked })} />
            <span>
              <strong>{t('privacy.cloud')}</strong>
              <span className="muse-check__desc">{t('privacy.cloud.desc')}</span>
              {!ai.cloudConfigured && <span className="muse-check__desc">{t('privacy.cloud.unavailable')}</span>}
            </span>
          </label>
        )}
        {canDictate && (
          <label className="muse-check">
            <input type="checkbox" checked={ai.privacy.speechConsent} onChange={(e) => ai.updatePrivacy({ speechConsent: e.target.checked })} />
            <span>
              <strong>{t('voice.dictation')}</strong>
              <span className="muse-check__desc">{t('voice.dictation.desc')}</span>
            </span>
          </label>
        )}
      </section>

      <section className="muse-section" aria-labelledby={`${id}-offline`}>
        <h4 id={`${id}-offline`}>{t('settings.offline')}</h4>
        <p>{ai.isOnline ? t(`offline.${ai.offlineReadiness}`) : t(verified ? 'offline.noNetwork' : 'offline.noNetworkSession')}</p>
        <label className="muse-check">
          <input type="checkbox" checked={ai.privacy.saveHistory} onChange={(e) => ai.updatePrivacy({ saveHistory: e.target.checked })} />
          <span>{t('privacy.history')}</span>
        </label>
        <div className="muse-row">
          <button
            type="button"
            className="muse-btn"
            onClick={() => {
              void ai.clearLocalData().then(() => setCleared(true));
            }}
          >
            {t('privacy.clearAll')}
          </button>
        </div>
        <p role="status" className="muse-muted">
          {cleared ? t('privacy.cleared') : ''}
        </p>
      </section>

      <section className="muse-section">
        <div className="muse-row">
          <button
            type="button"
            className="muse-btn muse-btn--primary"
            onClick={() => {
              void ai.clearConversation();
              onNewConversation();
            }}
          >
            {t('chat.new')}
          </button>
        </div>
      </section>

      <details className="muse-details muse-details--advanced" onToggle={(e) => setTechnicalOpen(e.currentTarget.open)}>
        <summary>{t('settings.technical')}</summary>
        <p className="muse-challenge">{t('tech.challenge')}</p>
        <p className="muse-muted">{t('tech.note')}</p>

        <fieldset className="muse-fieldset">
          <legend>{t('settings.mode')}</legend>
          {MODES.filter((m) => m !== 'cloud' || ai.cloudEnabled).map((m) => (
            <label key={m} className="muse-check">
              <input type="radio" name={`${id}-mode`} value={m} checked={ai.mode === m} onChange={() => ai.setMode(m)} />
              <span>
                <strong>{t(`mode.${m}`)}</strong>
                <span className="muse-check__desc">{t(`mode.${m}.desc`)}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="muse-field">
          <label htmlFor={`${id}-detail`}>{t('settings.detail')}</label>
          <select id={`${id}-detail`} className="muse-select" value={ai.detailLevel} onChange={(e) => ai.setDetailLevel(e.target.value as DetailLevel)}>
            {DETAILS.map((d) => (
              <option key={d} value={d}>
                {t(`detail.${d}`)}
              </option>
            ))}
          </select>
        </div>

        <section className="muse-section" aria-labelledby={`${id}-sem`}>
          <h4 id={`${id}-sem`}>{t('semantic.title')}</h4>
          <p className="muse-muted">{t('semantic.desc')}</p>
          <p role="status">
            <strong>{t(`semantic.state.${pack.state}`, { progress: pack.progress })}</strong>{' '}
            {pack.state === 'installed' && pack.cachedBytes !== null
              ? t('semantic.cached', { size: formatBytes(pack.cachedBytes, language) })
              : pack.expectedBytes !== null && pack.state !== 'incompatible'
                ? t('semantic.size', { size: formatBytes(pack.expectedBytes, language) })
                : ''}
          </p>
          {pack.state === 'installing' && <progress className="muse-progress" max={100} value={pack.progress} aria-label={t('semantic.title')} />}
          {lowEnd && pack.state !== 'installed' && <p className="muse-muted">{t('semantic.lowEnd')}</p>}
          {!ai.isOnline && pack.state !== 'installed' && <p className="muse-muted">{t('offline.advancedNeedsNetwork')}</p>}

          {/* A large download never starts on a single tap: the size is shown, then confirmed. */}
          {confirmDownload && (pack.state === 'not-installed' || pack.state === 'error') ? (
            <div className="muse-consent" role="alertdialog" aria-labelledby={`${id}-dl`}>
              <p id={`${id}-dl`}>
                {pack.expectedBytes !== null ? t('semantic.confirm', { size: formatBytes(pack.expectedBytes, language) }) : t('semantic.confirm.unknown')}
              </p>
              <div className="muse-row">
                <button
                  type="button"
                  className="muse-btn muse-btn--primary"
                  autoFocus
                  onClick={() => {
                    setConfirmDownload(false);
                    void ai.installSemanticPack();
                  }}
                >
                  {t('semantic.confirm.yes')}
                </button>
                <button type="button" className="muse-btn" onClick={() => setConfirmDownload(false)}>
                  {t('semantic.confirm.no')}
                </button>
              </div>
            </div>
          ) : (
            <div className="muse-row">
              {(pack.state === 'not-installed' || pack.state === 'error') && (
                <button type="button" className="muse-btn" disabled={!ai.isOnline} onClick={() => setConfirmDownload(true)}>
                  {t(pack.state === 'error' ? 'semantic.retry' : 'semantic.install')}
                </button>
              )}
              {pack.state === 'installing' && (
                <button type="button" className="muse-btn" onClick={ai.cancelSemanticInstall}>
                  {t('semantic.cancel')}
                </button>
              )}
              {pack.state === 'installed' && (
                <button type="button" className="muse-btn" onClick={() => void ai.removeSemanticPack()}>
                  {t('semantic.remove')}
                </button>
              )}
            </div>
          )}
        </section>

        {/* Measurements are read from the browser only once the section is opened. */}
        {technicalOpen && <TechnicalPanel />}
      </details>
    </div>
  );
};
