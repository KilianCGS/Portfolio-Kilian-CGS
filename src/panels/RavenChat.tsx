import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from '../components/Link';
import { FeatherIcon, InfoIcon, SendIcon } from '../components/RavenDecor';
import { useLanguage } from '../i18n';
import { buildAnswer, type Intent } from '../knowledge';
import { MAX_QUESTION, useRaven } from '../raven';

function RavenAnswer({ intent }: { intent: Intent }) {
  const { content, lang } = useLanguage();
  const { raven } = content;
  const answer = buildAnswer(intent, content, lang);
  return (
    <div className="bubble from-raven">
      <strong>{raven.name}</strong>
      {answer.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {answer.bullets && (
        <ul className="answer-bullets">
          {answer.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}
      {answer.footnotes?.map((note) => (
        <p key={note}>{note}</p>
      ))}
      {answer.sources.length > 0 && (
        <>
          <p className="sources-title">{raven.sourcesTitle}</p>
          <ul className="sources">
            {answer.sources.map((source) => (
              <li key={source.id}>
                <Link to={source.to}>{source.label}</Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function RavenChat() {
  const { content } = useLanguage();
  const { raven } = content;
  const { messages, pending, ask } = useRaven();
  const [draft, setDraft] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Lleva la conversación al último mensaje; si es más largo que la ventana, se empieza a leer por arriba.
  useEffect(() => {
    const element = log.current;
    const last = element?.lastElementChild as HTMLElement | null;
    if (!element || !last) return;
    const top = last.offsetHeight > element.clientHeight ? last.offsetTop - element.offsetTop - 4 : element.scrollHeight;
    element.scrollTo({ top });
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
            <RavenAnswer key={message.id} intent={message.intent} />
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
