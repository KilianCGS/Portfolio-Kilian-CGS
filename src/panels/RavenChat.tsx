import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from '../components/Link';
import { FeatherIcon, InfoIcon, SendIcon } from '../components/RavenDecor';
import { sections } from '../content';
import { useContent } from '../i18n';
import { MAX_QUESTION, useRaven } from '../raven';

export function RavenChat() {
  const { raven, nav } = useContent();
  const { messages, pending, ask } = useRaven();
  const [draft, setDraft] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Lleva la conversación al último mensaje.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, pending]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim() || pending) return;
    ask(draft);
    setDraft('');
    input.current?.focus();
  };

  return (
    <div className="raven-chat">
      <p className="raven-notice">
        <InfoIcon />
        {raven.notice}
      </p>
      <div className="raven-log" ref={log} role="log" aria-live="polite" aria-label={raven.historyLabel} tabIndex={0}>
        <p className="bubble from-raven">
          <strong>{raven.name}</strong>
          {raven.greeting}
        </p>
        {messages.map((message) =>
          message.role === 'user' ? (
            <p key={message.id} className="bubble from-user">
              <strong>{raven.you}</strong>
              {message.text}
            </p>
          ) : (
            <div key={message.id} className="bubble from-raven">
              <strong>{raven.name}</strong>
              <p>{raven.provisional}</p>
              <p className="sources-title">{raven.sourcesTitle}</p>
              <ul className="sources">
                {sections
                  .filter((section) => section !== 'cv')
                  .map((section) => (
                    <li key={section}>
                      <Link to={`/${section}`}>{nav[section]}</Link>
                    </li>
                  ))}
              </ul>
            </div>
          ),
        )}
        {pending && (
          <p className="bubble from-raven thinking">
            <strong>{raven.name}</strong>
            {raven.thinking}
          </p>
        )}
      </div>

      <div className="suggestions">
        <p className="suggestions-title">{raven.suggestionsTitle}</p>
        <ul>
          {raven.suggestions.map((question) => (
            <li key={question}>
              <button type="button" disabled={pending} onClick={() => {
                  ask(question);
                  input.current?.focus(); // el botón se desactiva mientras Corvus responde
                }}>
                <FeatherIcon />
                {question}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form className="raven-form" onSubmit={submit}>
        <label htmlFor="raven-input" className="visually-hidden">
          {raven.inputLabel}
        </label>
        <input
          id="raven-input"
          ref={input}
          value={draft}
          maxLength={MAX_QUESTION}
          autoComplete="off"
          placeholder={raven.placeholder}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" className="button primary" disabled={pending || !draft.trim()}>
          <SendIcon />
          {raven.send}
        </button>
      </form>
    </div>
  );
}
