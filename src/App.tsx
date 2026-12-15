import { useEffect, useRef, type ReactNode } from 'react';
import { MusicPlayer } from './components/MusicPlayer';
import { Panel } from './components/Panel';
import { Room } from './components/Room';
import { TopBar } from './components/TopBar';
import { sections } from './content';
import type { Section } from './content/types';
import { ProjectDetail, ProjectList } from './panels/Projects';
import { Cv } from './panels/Cv';
import { About, Contact, Timeline } from './panels/Sections';
import { useContent } from './i18n';
import { usePath } from './router';

const panels: Record<Section, ReactNode> = {
  proyectos: <ProjectList />,
  trayectoria: <Timeline />,
  'sobre-mi': <About />,
  cv: <Cv />,
  contacto: <Contact />,
};

export function App() {
  const content = useContent();
  const path = usePath();
  const [first = '', slug] = path.split('/').filter(Boolean);
  const section = sections.find((item) => item === first);

  const project = section === 'proyectos' && slug ? content.projects.find((item) => item.slug === slug) : undefined;
  const title = project?.name ?? (section ? content.nav[section] : '');

  // Recuerda desde dónde se abrió el panel para devolver allí el foco al cerrarlo.
  const opener = useRef<HTMLElement | null>(null);
  const lastSection = useRef<Section | undefined>(undefined);

  useEffect(() => {
    const track = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('dialog')) opener.current = target;
    };
    document.addEventListener('focusin', track);
    return () => document.removeEventListener('focusin', track);
  }, []);

  useEffect(() => {
    document.title = title ? `${title} · ${content.name}` : `${content.name} · ${content.title}`;
  }, [title, content]);

  useEffect(() => {
    if (!section && lastSection.current) {
      const fallback = document.querySelector<HTMLElement>(`[data-section="${lastSection.current}"]`);
      (opener.current?.isConnected ? opener.current : fallback)?.focus();
    }
    lastSection.current = section;
  }, [section]);

  return (
    <>
      <a className="skip" href="#nav">
        {content.ui.skip}
      </a>
      <TopBar current={first} />
      <Room />
      <MusicPlayer />
      {section && (
        <Panel title={title} view={path} variant={section}>
          {section === 'proyectos' && slug ? (
            project ? <ProjectDetail project={project} /> : <p>{content.ui.notFound}</p>
          ) : (
            panels[section]
          )}
        </Panel>
      )}
    </>
  );
}
