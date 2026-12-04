import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useMuseAI } from '../hooks/useMuseAI';
import { htmlLang, isRtl } from '../i18n';
import { MuseAssistant } from './MuseAssistant';
import { GuideMark } from './GuideMark';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, summary, [tabindex]:not([tabindex="-1"])';

/**
 * Floating mount: a compact launcher in the museum's Guide style and a dialog that contains the
 * very same <MuseAssistant />. It is rendered where you place it (no portal), so it inherits the
 * host's theme tokens from its ancestors.
 * Focus moves into the dialog on open, stays inside while it is open, and returns to the
 * launcher on close (Escape or the close button).
 */
export interface FloatingAssistantProps {
  /** Corner of the viewport. `bottom-end` (default) is bottom right in French, bottom left in Arabic. */
  position?: 'bottom-end' | 'bottom-start';
  /** Text of the launcher. Defaults to the localized "Guide MUSE". */
  label?: string;
  /**
   * Stacking order of the launcher and dialog above the museum (a 3D canvas, the host's own
   * overlays). Default 2147483000; the CSS variable `--muse-z-index` on an ancestor works too.
   */
  zIndex?: number;
  /**
   * Renders the launcher and dialog into this element instead of where the component is placed.
   * The element must sit inside the part of the page that carries the museum's theme tokens.
   */
  portalTarget?: HTMLElement | null;
}

const CLOSE_MS = 140;

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({ position = 'bottom-end', label, zIndex, portalTarget }) => {
  const { t, language, scheme, isFloatingOpen, setFloatingOpen } = useMuseAI();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  // The dialog leaves with a short fade before it is removed; with reduced motion it just goes.
  const [wasOpen, setWasOpen] = useState(isFloatingOpen);
  const [closing, setClosing] = useState(false);
  if (wasOpen !== isFloatingOpen) {
    setWasOpen(isFloatingOpen);
    const still = typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setClosing(!isFloatingOpen && !still);
  }
  useEffect(() => {
    if (!closing) return;
    const id = window.setTimeout(() => setClosing(false), CLOSE_MS);
    return () => window.clearTimeout(id);
  }, [closing]);
  // Focus returns to the launcher once it is back on screen.
  const showLauncher = !isFloatingOpen && !closing;
  const hadDialog = useRef(false);
  useEffect(() => {
    if (showLauncher && hadDialog.current) launcherRef.current?.focus();
    hadDialog.current = !showLauncher;
  }, [showLauncher]);

  // Mobile keyboards: keep the dialog inside the part of the screen that is really visible, so the
  // question field is never hidden behind the on-screen keyboard.
  useEffect(() => {
    const viewport = typeof window !== 'undefined' ? window.visualViewport : null;
    const root = rootRef.current;
    if (!isFloatingOpen || !viewport || !root) return;
    const sync = () => root.style.setProperty('--muse-viewport-height', `${Math.round(viewport.height)}px`);
    sync();
    viewport.addEventListener('resize', sync);
    return () => {
      viewport.removeEventListener('resize', sync);
      root.style.removeProperty('--muse-viewport-height');
    };
  }, [isFloatingOpen]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      setFloatingOpen(false);
      return;
    }
    if (event.key !== 'Tab' || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
    if (items.length === 0) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const node = (
    <div
      ref={rootRef}
      className={`muse-ai muse-floating muse-floating--${position}`}
      style={zIndex === undefined ? undefined : ({ '--muse-z-index': zIndex } as CSSProperties)}
      data-scheme={scheme}
      lang={htmlLang(language)}
      dir={isRtl(language) ? 'rtl' : 'ltr'}
    >
      {(isFloatingOpen || closing) && (
        <div
          ref={dialogRef}
          className={`muse-floating__dialog${closing ? ' muse-floating__dialog--closing' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={t('floating.label')}
          onKeyDown={onKeyDown}
        >
          <MuseAssistant variant="floating" autoFocus={!closing} onClose={() => setFloatingOpen(false)} />
        </div>
      )}
      {showLauncher && (
        <button
          ref={launcherRef}
          type="button"
          className="muse-launcher"
          aria-haspopup="dialog"
          aria-expanded={false}
          aria-label={t('floating.open')}
          onClick={() => setFloatingOpen(true)}
        >
          <GuideMark />
          <span className="muse-launcher__text">
            <span className="muse-launcher__name">{label ?? t('floating.label')}</span>
            <span className="muse-launcher__hint">{t('floating.hint')}</span>
          </span>
        </button>
      )}
    </div>
  );
  return portalTarget ? createPortal(node, portalTarget) : node;
};
