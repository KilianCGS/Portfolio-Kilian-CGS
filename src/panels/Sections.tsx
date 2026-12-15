import { content } from '../content';

const { ui } = content;

export function Timeline() {
  return (
    <>
      <p className="badge">{ui.pending}</p>
      <p className="note">{content.timelineNote}</p>
      <ol className="timeline">
        {content.timeline.map((entry) => (
          <li key={entry.title}>
            <h3>{entry.title}</h3>
            <p>{entry.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

export function About() {
  return (
    <>
      <p className="badge">{ui.pending}</p>
      <p className="lead">{content.about.draft}</p>
      <p className="note">{content.about.note}</p>
    </>
  );
}

export function Cv() {
  return (
    <>
      <p className="badge">{ui.pending}</p>
      <p>{content.cv.text}</p>
    </>
  );
}

export function Contact() {
  const { github, linkedinPending } = content.contact;
  return (
    <>
      <p className="actions">
        <a className="button" href={github.url} target="_blank" rel="noreferrer">
          {github.label} ↗
        </a>
      </p>
      <p className="note">{linkedinPending}</p>
    </>
  );
}
