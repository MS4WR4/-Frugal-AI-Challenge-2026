import React, { useEffect, useId } from 'react';
import { useMuseAI } from '../hooks/useMuseAI';
import { formatBytes } from '../i18n';
import type { Measured } from '../types';

type Kind = Measured<unknown>['kind'];
const formatMs = (value: number): string => `${value < 10 ? value.toFixed(1) : Math.round(value)} ms`;

/**
 * The measured part of « Informations techniques » — the frugality evidence, for the jury and
 * the curious. Plain tables: the latest answers (engine, reason, time) and the session's
 * resources. Every value is real and tagged measured / declared / not measurable here; no
 * chart, no estimate of energy or CO₂ (a browser cannot measure them).
 */
export const TechnicalPanel: React.FC = () => {
  const { t, language, metrics: m, messages, refreshStatus, offlineReadiness, isOnline } = useMuseAI();
  const id = useId();

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const none = t('tech.none');
  const ms = (value: number | null) => (value === null ? none : formatMs(value));
  const bytes = (item: Measured<number>) => (item.value === null ? none : formatBytes(item.value, language));
  const recent = messages.filter((message) => message.role === 'assistant' && message.decision).slice(-5).reverse();

  const rows: Array<[string, string, Kind]> = [
    [t('tech.engine'), m.lastEngine ? `${t(`engine.${m.lastEngine}`)} — ${t(`engine.${m.lastEngine}.tech`)}` : none, 'measured'],
    [t('tech.reason'), m.lastReason ? t(`reason.${m.lastReason}`) : none, 'measured'],
    [t('tech.processing'), m.lastEngine ? t(m.lastEngine === 'cloud' ? 'processing.external' : 'processing.local') : none, 'measured'],
    [t('tech.latency'), ms(m.lastLatencyMs), 'measured'],
    [t('tech.avg'), ms(m.averageLatencyMs), 'measured'],
    [t('tech.queries'), `${m.queryCount} — ${t('tech.byEngine', m.engineCounts)}`, 'measured'],
    [t('tech.cloud'), String(m.cloudRequestCount), 'measured'],
    [t('tech.offlineAnswers'), String(m.offlineQueryCount), 'measured'],
    [t('tech.readiness'), `${t(`status.${offlineReadiness}`)}${offlineReadiness === 'checking' ? '' : ` — ${t(`status.${offlineReadiness}.desc`)}`}`, 'measured'],
    [t('tech.connection'), t(isOnline ? 'status.online' : 'status.offline'), 'measured'],
    [t('tech.knowledge'), formatBytes(m.knowledgeBytes, language), 'measured'],
    [t('tech.model'), bytes(m.semanticPack), m.semanticPack.kind],
    [t('tech.coldStart'), ms(m.smartColdStartMs), m.smartColdStartMs === null ? 'unavailable' : 'measured'],
    [t('tech.storage'), bytes(m.storageUsedBytes), m.storageUsedBytes.kind],
    [t('tech.essential'), bytes(m.essentialBytes), m.essentialBytes.kind],
    [t('tech.network'), bytes(m.networkTransferBytes), m.networkTransferBytes.kind],
    [t('tech.memory'), bytes(m.jsHeapBytes), m.jsHeapBytes.kind],
  ];

  return (
    <>
      <section className="muse-section" aria-labelledby={`${id}-recent`}>
        <h4 id={`${id}-recent`}>{t('tech.recent')}</h4>
        {recent.length === 0 ? (
          <p className="muse-muted">{t('tech.none.answers')}</p>
        ) : (
          <ol className="muse-techanswers">
            {recent.map((message) => {
              const decision = message.decision!;
              return (
                <li key={message.id}>
                  <strong>
                    {t(`engine.${decision.engine}.tech`)}
                    {typeof message.latencyMs === 'number' && <span className="muse-techanswers__ms"> · {formatMs(message.latencyMs)}</span>}
                  </strong>
                  <span>
                    {t(`reason.${decision.reason}`)}
                    {decision.evidence !== 'none' && ` (${t(`evidence.${decision.evidence}`)})`}
                  </span>
                  <span className="muse-muted">
                    {t(decision.engine === 'cloud' ? 'processing.external' : 'processing.local')} · {t('tech.stages')} :{' '}
                    <span dir="ltr">{decision.stages.map((stage) => `${stage.stage.toUpperCase()} ${formatMs(stage.durationMs)}`).join(' · ')}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="muse-section" aria-labelledby={`${id}-measures`}>
        <h4 id={`${id}-measures`}>{t('tech.measures')}</h4>
        <table className="muse-table">
          <tbody>
            {rows.map(([label, value, kind]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{value}</td>
                <td className={`muse-kind muse-kind--${kind}`}>{t(`tech.kind.${kind}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" className="muse-btn" onClick={() => void refreshStatus()}>
          {t('tech.refresh')}
        </button>
      </section>
    </>
  );
};
