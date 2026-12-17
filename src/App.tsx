import { useEffect, useRef, type ReactNode } from 'react';
import { Panel } from './components/Panel';
import { Room } from './components/Room';
import { TopBar } from './components/TopBar';
import { sections } from './content';
import type { Section } from './content/types';
import { ProjectDetail, ProjectList } from './panels/Projects';
import { Cv } from './panels/Cv';
import { RavenFrame, RavenAvatar } from './components/RavenDecor';
import { RavenChat } from './panels/RavenChat';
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
  // El cuervo tiene su propia ruta, pero no forma parte de la navegación principal.
  const raven = first === 'cuervo';
  const panelId = section ?? (raven ? 'cuervo' : undefined);
  const title = raven ? content.raven.name : (project?.name ?? (section ? content.nav[section] : ''));

  // Recuerda desde dónde se abrió el panel para devolver allí el foco al cerrarlo.
  const opener = useRef<HTMLElement | null>(null);
  const lastSection = useRef<string | undefined>(undefined);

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
    if (!panelId && lastSection.current) {
      const fallback = document.querySelector<HTMLElement>(`[data-section="${lastSection.current}"]`);
      const usable = opener.current?.isConnected && opener.current.getClientRects().length > 0;
      (usable ? opener.current : fallback)?.focus();
    }
    lastSection.current = panelId;
  }, [panelId]);

  return (
    <>
      <TopBar current={first} />
      <Room />
      {panelId && (
        <Panel
          title={title}
          view={path}
          variant={panelId}
          {...(raven ? { avatar: <RavenAvatar />, subtitle: content.raven.subtitle, decor: <RavenFrame /> } : {})}
        >
          {raven ? (
            <RavenChat />
          ) : section === 'proyectos' && slug ? (
            project ? <ProjectDetail project={project} /> : <p>{content.ui.notFound}</p>
          ) : (
            section && panels[section]
          )}
        </Panel>
      )}
    </>
  );
}
