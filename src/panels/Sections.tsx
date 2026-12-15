import { useContent } from '../i18n';
import { ContactForm } from './ContactForm';

function Entries({ entries }: { entries: { title: string; place: string; period: string; points?: string[] }[] }) {
  return (
    <ol className="timeline">
      {entries.map((entry) => (
        <li key={entry.title}>
          <p className="period">{entry.period}</p>
          <h4>{entry.title}</h4>
          <p className="place">{entry.place}</p>
          {entry.points && (
            <ul>
              {entry.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}

export function Timeline() {
  const { timeline } = useContent();
  return (
    <>
      <p className="note">{timeline.intro}</p>
      <h3>{timeline.experienceTitle}</h3>
      <Entries entries={timeline.experience} />
      <h3>{timeline.educationTitle}</h3>
      <Entries entries={timeline.education} />
      <h3>{timeline.languagesTitle}</h3>
      <ul className="languages">
        {timeline.languages.map(({ name, level }) => (
          <li key={name}>
            <strong>{name}</strong>
            <span>{level}</span>
          </li>
        ))}
      </ul>
      <h3>{timeline.toolsTitle}</h3>
      <dl className="tools">
        {timeline.tools.map(({ group, items }) => (
          <div key={group}>
            <dt>{group}</dt>
            <dd>
              <ul className="tags">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function About() {
  const { about, ui } = useContent();
  return (
    <>
      <img className="about-portrait" src="/images/portrait-frame.png" alt={ui.portraitAlt} width={104} height={157} />
      {about.paragraphs.map((paragraph, index) => (
        <p key={paragraph} className={index === 0 ? 'lead' : undefined}>
          {paragraph}
        </p>
      ))}
      <h3>{about.qualitiesTitle}</h3>
      <ul className="qualities">
        {about.qualities.map(({ title, text }) => (
          <li key={title}>
            <strong>{title}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <h3>{about.openToTitle}</h3>
      <ul className="tags">
        {about.openTo.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

export function Contact() {
  const { contact } = useContent();
  return (
    <>
      <p>{contact.intro}</p>
      <p className="actions">
        <a className="button" href={contact.linkedin.url} target="_blank" rel="noreferrer">
          {contact.linkedin.label} ↗
        </a>
        <a className="button" href={contact.github.url} target="_blank" rel="noreferrer">
          {contact.github.label} ↗
        </a>
      </p>
      <h3>{contact.form.title}</h3>
      <ContactForm />
    </>
  );
}
