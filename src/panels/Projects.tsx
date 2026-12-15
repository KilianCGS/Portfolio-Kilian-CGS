import { Link } from '../components/Link';
import { content } from '../content';
import type { Project } from '../content/types';

const { ui } = content;

function Stack({ items }: { items: string[] }) {
  return (
    <ul className="tags">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function ProjectList() {
  return (
    <ul className="cards">
      {content.projects.map((project) => (
        <li key={project.slug} className="card">
          <h3>{project.name}</h3>
          <p>{project.summary}</p>
          <Stack items={project.stack} />
          <Link className="button" to={`/proyectos/${project.slug}`}>
            {ui.openProject}
            <span className="visually-hidden">: {project.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ProjectDetail({ project }: { project: Project }) {
  return (
    <article>
      <Link to="/proyectos">{ui.allProjects}</Link>

      <h3>{ui.summary}</h3>
      <p className="lead">{project.summary}</p>
      <Stack items={project.stack} />

      <h3>{ui.links}</h3>
      {project.links.length > 0 && (
        <p className="actions">
          {project.links.map((link) => (
            <a key={link.url} className="button" href={link.url} target="_blank" rel="noreferrer">
              {link.label} ↗
            </a>
          ))}
        </p>
      )}
      {project.linksNote && <p className="note">{project.linksNote}</p>}

      <h3>{ui.role}</h3>
      {project.role.pending && <p className="badge">{ui.pending}</p>}
      <p>{project.role.text}</p>
      {project.role.items && (
        <ul>
          {project.role.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}

      <h3>{ui.facts}</h3>
      <ul>
        {project.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>

      <h3>{ui.technical}</h3>
      <ul>
        {project.technical.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}
