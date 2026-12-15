import { content, sections } from '../content';
import { Link } from './Link';

export function TopBar({ current }: { current: string }) {
  return (
    <header className="topbar">
      <p className="identity">
        <strong>{content.name}</strong>
        <span>{content.tagline}</span>
      </p>
      <nav id="nav" aria-label={content.ui.mainNav} tabIndex={-1}>
        <ul>
          {sections.map((section) => (
            <li key={section}>
              <Link to={`/${section}`} aria-current={current === section ? 'page' : undefined}>
                {content.nav[section]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
