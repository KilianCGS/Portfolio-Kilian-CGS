import { Link } from '../components/Link';
import type { Project } from '../content/types';
import { useContent } from '../i18n';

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
  const { projects, ui } = useContent();
  return (
    <ul className="cards">
      {projects.map((project) => (
        <li key={project.slug} className={`card${project.featured ? ' featured' : ''}`}>
          <p className="kind">
            {project.featured && <span className="badge">{ui.featured}</span>}
            {project.kind}
          </p>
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
  const { ui } = useContent();
  return (
    <article>
      <Link to="/proyectos">{ui.allProjects}</Link>

      <p className="kind">
        {project.featured && <span className="badge">{ui.featured}</span>}
        {project.kind}
      </p>
      <h3>{ui.summary}</h3>
      <p className="lead">{project.summary}</p>
      <Stack items={project.stack} />

      <h3>{ui.links}</h3>
      <p className="actions">
        <a className="button" href={project.repo} target="_blank" rel="noreferrer">
          {ui.repo} ↗
        </a>
        {project.demo && (
          <a className="button primary" href={project.demo} target="_blank" rel="noreferrer">
            {ui.demo} ↗
          </a>
        )}
      </p>

      {project.images && project.images.length > 0 && (
        <>
          <h3>{ui.gallery}</h3>
          <ul className="gallery">
            {project.images.map((image) => (
              <li key={image.src}>
                <img src={image.src} alt={image.alt} loading="lazy" />
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>{ui.role}</h3>
      <p>{project.role.text}</p>
      {project.role.items && (
        <ul>
          {project.role.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {project.roleNote && <p className="note">{project.roleNote}</p>}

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
