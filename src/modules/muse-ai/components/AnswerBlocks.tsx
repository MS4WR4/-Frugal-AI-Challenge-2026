import React from 'react';
import { isSafeHttpUrl, pickText } from '../adapters/museumAdapter';
import { tpl } from '../core/engines/eco/templates';
import { useMuseAI } from '../hooks/useMuseAI';
import type { AnswerBlock, AnswerEntryRef, SupportedLanguage } from '../types';
import { domainClass } from './answerHelpers';
import { Icon } from './icons';

/**
 * Domain and status of an entry, always from the knowledge base (never guessed from text).
 * The domain name is written, and so is the status: colour and line style only repeat them.
 */
const EntryMeta: React.FC<{ entry: AnswerEntryRef }> = ({ entry }) => {
  const { t, knowledge, categoryLabel } = useMuseAI();
  const achievement = knowledge.byId.get(entry.id);
  const domain = domainClass(achievement);
  const future = entry.status === 'future-scenario';
  return (
    <span className="muse-meta">
      <span className={`muse-domain muse-domain--${domain}`}>
        {domain === 'neutral' ? (achievement ? categoryLabel(achievement.category) : '') : t(`domain.${domain}`)}
      </span>
      <span className={`muse-statuslabel muse-statuslabel--${entry.status}`}>
        {future ? t('chat.status.futureYear', { year: entry.year }) : t('chat.status.historical')}
      </span>
    </span>
  );
};

/** A lightweight reference to one museum entry: point, year, title, domain, status. */
export const EntryReference: React.FC<{ entry: AnswerEntryRef; as?: 'heading' | 'row' }> = ({ entry, as = 'row' }) => {
  const { knowledge } = useMuseAI();
  const domain = domainClass(knowledge.byId.get(entry.id));
  return (
    <span className={`muse-ref muse-ref--${entry.status} muse-ref--${domain} muse-ref--${as}`}>
      <span className="muse-ref__point" aria-hidden="true" />
      <span className="muse-ref__year" dir="ltr">
        {entry.year}
      </span>
      <span className="muse-ref__body">
        {as === 'heading' ? <h4 className="muse-ref__title">{entry.title}</h4> : <span className="muse-ref__title">{entry.title}</span>}
        <EntryMeta entry={entry} />
        {entry.text && <span className="muse-ref__text">{entry.text}</span>}
      </span>
    </span>
  );
};

/** One entry of a choice the guide asks the visitor to make. Selecting it asks about exactly that entry. */
const EntryRow: React.FC<{ entry: AnswerEntryRef; language: SupportedLanguage }> = ({ entry, language }) => {
  const { ask, isProcessing } = useMuseAI();
  return (
    <button
      type="button"
      className="muse-entryrow"
      disabled={isProcessing}
      onClick={() => void ask(tpl(language, 'sugAbout', { title: entry.title }), { achievementId: entry.id })}
    >
      <EntryReference entry={entry} />
    </button>
  );
};

/**
 * One achievement of a list or timeline, as an interactive reference: year, title, domain and
 * status are always visible; opening it shows the museum's short description, its first source
 * and the two ways forward (have it explained, see it in the museum). All of it comes from the
 * host's record — nothing is written here.
 */
const AchievementCard: React.FC<{ entry: AnswerEntryRef; language: SupportedLanguage }> = ({ entry, language }) => {
  const { t, ask, isProcessing, knowledge, navigate, canNavigate } = useMuseAI();
  const achievement = knowledge.byId.get(entry.id);
  const description = entry.text ?? (achievement ? pickText(achievement.simpleDescription, language) : '');
  const source = achievement?.sources[0];
  return (
    <details className={`muse-card muse-card--${entry.status} muse-card--${domainClass(achievement)}`}>
      <summary className="muse-entryrow">
        <EntryReference entry={{ ...entry, text: undefined }} />
      </summary>
      <div className="muse-card__body">
        {description && <p className="muse-card__text">{description}</p>}
        {source && (
          <p className="muse-card__source">
            <span>{t('card.source')}</span> {[source.label, source.organization, source.year].filter(Boolean).join(', ')}
            {isSafeHttpUrl(source.url) && (
              <>
                {' · '}
                <a className="muse-source__link" href={source.url} target="_blank" rel="noopener noreferrer">
                  {t('chat.openSource')}
                  <span className="muse-sr"> : {source.label}</span>
                </a>
              </>
            )}
          </p>
        )}
        <div className="muse-actions">
          <button type="button" className="muse-chip" disabled={isProcessing} onClick={() => void ask(tpl(language, 'sugAbout', { title: entry.title }), { achievementId: entry.id })}>
            {t('card.explain')}
          </button>
          {canNavigate && achievement?.route && (
            <button type="button" className="muse-chip" onClick={() => navigate({ route: achievement.route!, label: entry.title, achievementId: achievement.id })}>
              <Icon name="open" size={16} />
              <span>{t('action.view')}</span>
            </button>
          )}
        </div>
      </div>
    </details>
  );
};

/**
 * Renders a structured answer. The blocks come from the engine; nothing here adds content.
 * Lists, timelines and comparisons keep their real structure (ul / ol / dl) for screen readers.
 */
export const AnswerBlocks: React.FC<{ blocks: AnswerBlock[]; language: SupportedLanguage }> = ({ blocks, language }) => {
  const { t, historicalCutoffYear } = useMuseAI();
  return (
    <div className="muse-answer">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        switch (block.type) {
          case 'heading':
            return (
              <header key={key} className="muse-answer__entry">
                <EntryReference entry={block.entry} as="heading" />
              </header>
            );
          case 'lead':
            return (
              <p key={key} className="muse-lead">
                {block.text}
              </p>
            );
          case 'text':
            return (
              <div key={key} className="muse-para">
                {block.label && <h5 className="muse-para__label">{block.label}</h5>}
                <p>{block.text}</p>
              </div>
            );
          case 'list': {
            const items = (
              <ul className="muse-entrylist">
                {block.items.map((entry) => (
                  <li key={entry.id}>{block.title ? <AchievementCard entry={entry} language={language} /> : <EntryRow entry={entry} language={language} />}</li>
                ))}
              </ul>
            );
            // "See also" under an answer about one achievement is optional reading: folded by default.
            if (block.title && blocks.slice(0, index).some((b) => b.type === 'heading')) {
              return (
                <details key={key} className="muse-details muse-details--more">
                  <summary>
                    {block.title} ({block.items.length})
                  </summary>
                  {items}
                </details>
              );
            }
            return (
              <div key={key} className="muse-group">
                {block.title && <h5 className="muse-group__title">{block.title}</h5>}
                {items}
              </div>
            );
          }
          case 'timeline': {
            // The museum's temporal reference separates what happened from what is imagined.
            const firstFuture = block.items.findIndex((entry) => entry.year > historicalCutoffYear);
            const showReference = firstFuture > 0;
            return (
              <div key={key} className="muse-group">
                {block.title && <h5 className="muse-group__title">{block.title}</h5>}
                <ol className="muse-entrylist muse-entrylist--timeline">
                  {block.items.map((entry, position) => (
                    <React.Fragment key={entry.id}>
                      {showReference && position === firstFuture && (
                        <li className="muse-timeref">
                          <span>{t('timeline.reference', { year: historicalCutoffYear })}</span>
                        </li>
                      )}
                      <li className={`muse-tl muse-tl--${entry.status}`}>
                        <AchievementCard entry={entry} language={language} />
                      </li>
                    </React.Fragment>
                  ))}
                </ol>
              </div>
            );
          }
          case 'comparison':
            return (
              <div key={key} className="muse-compare">
                <div className="muse-compare__columns">
                  {block.columns.map((column) => (
                    <section key={column.entry.id} className="muse-compare__col">
                      <EntryReference entry={column.entry} as="heading" />
                      <dl className="muse-compare__facts">
                        <dt>{block.rowLabels.theme}</dt>
                        <dd>{column.category}</dd>
                        <dt>{block.rowLabels.summary}</dt>
                        <dd>{column.summary}</dd>
                        {column.impact && (
                          <>
                            <dt>{block.rowLabels.impact}</dt>
                            <dd>{column.impact}</dd>
                          </>
                        )}
                      </dl>
                    </section>
                  ))}
                </div>
                {block.notes.length > 0 && (
                  <ul className="muse-compare__notes">
                    {block.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          case 'note':
            return (
              <p key={key} className={`muse-notice muse-notice--${block.tone}`}>
                {block.text}
              </p>
            );
          default:
            return null;
        }
      })}
    </div>
  );
};
