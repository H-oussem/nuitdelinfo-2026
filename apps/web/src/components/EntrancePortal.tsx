// The entrance portal (Nour's design §5): a temple façade with two bronze
// doors. Turning the key opens them (≈ 3.15 s); « Entrer directement »,
// Escape or reduced motion fade it out in 0.45 s. Shown on the home page
// only: a deep link (the jury opens /verifier directly) goes straight in.
import type { KeyboardEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../home/useInView';
import { useT } from '../i18n/LanguageContext';
import './chrome.css';

type PortalState = 'closed' | 'opening' | 'fading' | 'gone';

export function EntrancePortal({ show }: { show: boolean }) {
  const t = useT().portal;
  const [state, setState] = useState<PortalState>(show ? 'closed' : 'gone');
  const dialogRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef<HTMLButtonElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const visible = state !== 'gone';

  useEffect(() => {
    if (!visible) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [visible]);

  useEffect(() => {
    // Focus the dialog itself: screen readers announce it, Tab reaches the
    // key, and no focus ring is drawn around the key before anyone acts.
    if (state === 'closed') dialogRef.current?.focus();
  }, [state]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!visible) return null;

  const open = (skip: boolean) => {
    if (state !== 'closed') return;
    if (skip || prefersReducedMotion()) {
      setState('fading');
      timer.current = window.setTimeout(() => setState('gone'), 450);
      return;
    }
    setState('opening');
    timer.current = window.setTimeout(() => setState('gone'), 3150);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      open(true);
    } else if (event.key === 'Tab') {
      // Two buttons only: keep the focus inside the dialog.
      event.preventDefault();
      (document.activeElement === keyRef.current ? skipRef : keyRef).current?.focus();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.label}
      ref={dialogRef}
      tabIndex={-1}
      className={`portal portal--${state}`}
      onKeyDown={onKeyDown}
    >
      <div className="portal__facade">
        <div aria-hidden="true" className="portal__pediment">
          <div className="portal__pediment-inner" />
          <div className="portal__pediment-gem" />
        </div>
        <div aria-hidden="true" className="portal__architrave">
          Museum memoriarum futuri · MMXXVI
        </div>
        <div className="portal__row">
          <PortalColumn />
          <div className="portal__frame">
            <div className="portal__doorway">
              <div aria-hidden="true" className="portal__glow" />
              <div aria-hidden="true" className="portal__door portal__door--left">
                <DoorPanels />
                <span className="portal__ring" />
                <span className="portal__stud" />
              </div>
              <div aria-hidden="true" className="portal__door portal__door--right">
                <DoorPanels />
                <span className="portal__ring" />
                <span className="portal__stud" />
              </div>
              <div aria-hidden="true" className="portal__seam" />
              <div className="portal__text">
                <p className="portal__event">{t.event}</p>
                <p className="portal__welcome">{t.welcome}</p>
                <p className="portal__title">{t.title}</p>
                <p className="portal__tagline">{t.tagline}</p>
                <button
                  ref={keyRef}
                  type="button"
                  className="portal__key-button"
                  aria-label={t.keyLabel}
                  onClick={() => open(false)}
                >
                  <span aria-hidden="true" className="portal__key">
                    <span className="portal__key-bow" />
                    <span className="portal__key-gem" />
                    <span className="portal__key-shaft" />
                    <span className="portal__key-collar" />
                    <span className="portal__key-bit portal__key-bit--a" />
                    <span className="portal__key-bit portal__key-bit--b" />
                  </span>
                  <span aria-hidden="true" className="portal__key-title">
                    {t.keyTitle}
                  </span>
                  <span aria-hidden="true" className="portal__key-hint">
                    {t.keyHint}
                  </span>
                </button>
              </div>
            </div>
          </div>
          <PortalColumn />
        </div>
        <div aria-hidden="true" className="portal__step portal__step--1" />
        <div aria-hidden="true" className="portal__step portal__step--2" />
        <div aria-hidden="true" className="portal__step portal__step--3" />
      </div>
      <button ref={skipRef} type="button" className="portal__skip" onClick={() => open(true)}>
        {t.skip}
      </button>
    </div>
  );
}

function PortalColumn() {
  return (
    <div aria-hidden="true" className="portal__column">
      <div className="portal__capital" />
      <div className="portal__shaft" />
      <div className="portal__base" />
    </div>
  );
}

function DoorPanels() {
  return (
    <div className="portal__leaf">
      <div className="portal__panel" />
      <div className="portal__panel" />
    </div>
  );
}
