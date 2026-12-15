import { useEffect, useRef, useState } from 'react';
import { sections } from '../content';
import { useLanguage } from '../i18n';
import { Icon } from './MusicPlayer';
import { LanguageSwitch } from './LanguageSwitch';
import { Link } from './Link';

type Rects = [number, number, number, number][];
const burger: Rects = [[1, 2, 8, 1], [1, 4, 8, 1], [1, 6, 8, 1]];
const cross: Rects = [[1, 1, 1, 1], [2, 2, 1, 1], [3, 3, 1, 1], [4, 4, 2, 2], [6, 3, 1, 1], [7, 2, 1, 1], [8, 1, 1, 1], [3, 6, 1, 1], [2, 7, 1, 1], [1, 8, 1, 1], [6, 6, 1, 1], [7, 7, 1, 1], [8, 8, 1, 1]];

/**
 * Barra superior. En escritorio, los cinco enlaces van en línea. En móvil se reúnen tras un botón de menú que se
 * cierra al elegir una sección, al tocar fuera o con Escape (el botón solo existe en la composición móvil).
 */
export function TopBar({ current }: { current: string }) {
  const { content } = useLanguage();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const close = (returnFocus = false) => {
    setOpen(false);
    if (returnFocus) toggle.current?.focus();
  };

  // Al cambiar de sección o al pasar a escritorio, el menú se cierra.
  useEffect(() => setOpen(false), [current]);
  useEffect(() => {
    const desktop = window.matchMedia('(min-aspect-ratio: 6/5)');
    const onChange = () => desktop.matches && setOpen(false);
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const skip = (event: React.MouseEvent) => {
    event.preventDefault();
    const menuMode = toggle.current && getComputedStyle(toggle.current).display !== 'none';
    if (menuMode) {
      setOpen(true);
      requestAnimationFrame(() => nav.current?.querySelector('a')?.focus());
    } else {
      nav.current?.focus();
    }
  };

  return (
    <>
      <a className="skip" href="#nav" onClick={skip}>
        {content.ui.skip}
      </a>
      <header className={`topbar${open ? ' menu-open' : ''}`}>
        <p className="identity">
          <strong>{content.name}</strong>
          <span>{content.title}</span>
        </p>
        <button
          ref={toggle}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="nav"
          aria-label={open ? content.ui.menuClose : content.ui.menuOpen}
          onClick={() => setOpen(!open)}
        >
          <Icon rects={open ? cross : burger} size={24} />
        </button>
        <nav id="nav" ref={nav} aria-label={content.ui.mainNav} tabIndex={-1}>
          <ul>
            {sections.map((section) => (
              <li key={section}>
                <Link to={`/${section}`} aria-current={current === section ? 'page' : undefined} onClick={() => setOpen(false)}>
                  {content.nav[section]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitch />
        {open && <div className="menu-backdrop" onClick={() => close()} aria-hidden="true" />}
      </header>
    </>
  );
}
