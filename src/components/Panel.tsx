import { useEffect, useRef, type ReactNode } from 'react';
import { useContent } from '../i18n';
import { closeToRoom } from '../router';
import { LanguageSwitch } from './LanguageSwitch';

export function Panel({ title, view, variant, children }: { title: string; view: string; variant: string; children: ReactNode }) {
  const content = useContent();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  // Al cambiar de vista dentro del panel, el foco va al título nuevo.
  useEffect(() => {
    body.current?.scrollTo(0, 0);
    heading.current?.focus();
  }, [view]);

  return (
    <dialog
      ref={dialog}
      className={`panel panel-${variant}`}
      aria-labelledby="panel-title"
      onCancel={(event) => {
        event.preventDefault();
        closeToRoom();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeToRoom();
        }
      }}
      onClick={(event) => {
        if (event.target === dialog.current) closeToRoom();
      }}
    >
      <div className="panel-frame">
        <header className="panel-head">
          <h2 id="panel-title" ref={heading} tabIndex={-1}>
            {title}
          </h2>
          <LanguageSwitch />
          <button type="button" className="close" onClick={closeToRoom}>
            <span aria-hidden="true">✕</span>
            {content.ui.close}
          </button>
        </header>
        <div className="panel-body" ref={body}>
          {children}
        </div>
      </div>
    </dialog>
  );
}
