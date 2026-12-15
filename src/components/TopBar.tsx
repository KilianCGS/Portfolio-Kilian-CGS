import { sections } from '../content';
import { useLanguage } from '../i18n';
import { LanguageSwitch } from './LanguageSwitch';
import { Link } from './Link';

export function TopBar({ current }: { current: string }) {
  const { content } = useLanguage();
  return (
    <header className="topbar">
      <p className="identity">
        <strong>{content.name}</strong>
        <span>{content.title}</span>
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
      <LanguageSwitch />
    </header>
  );
}
