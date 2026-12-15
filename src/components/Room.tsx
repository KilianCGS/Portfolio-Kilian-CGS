import { useEffect, useState } from 'react';
import { content } from '../content';
import type { Section } from '../content/types';
import { navigate } from '../router';
import { RoomBackground, Sprite, type SpriteName } from './Art';

const objects: { section: Section; sprite: SpriteName }[] = [
  { section: 'proyectos', sprite: 'computer' },
  { section: 'trayectoria', sprite: 'board' },
  { section: 'sobre-mi', sprite: 'notebook' },
  { section: 'cv', sprite: 'drawer' },
  { section: 'contacto', sprite: 'window' },
];

export function Room() {
  const [lightOn, setLightOn] = useState(true);
  const [reaction, setReaction] = useState<{ who: 'mug' | 'figure'; id: number } | null>(null);
  const { extras } = content;

  useEffect(() => {
    if (!reaction) return;
    const timer = window.setTimeout(() => setReaction(null), 3000);
    return () => window.clearTimeout(timer);
  }, [reaction]);

  return (
    <main className="viewport">
      <h1 className="visually-hidden">
        {content.name} — {content.tagline}
      </h1>
      <section className={`stage${lightOn ? '' : ' lights-off'}`} aria-label={content.ui.room}>
        <RoomBackground />
        <div className="glow" aria-hidden="true" />

        {objects.map(({ section, sprite }) => (
          <button
            key={section}
            type="button"
            className={`hotspot hotspot-${sprite}`}
            data-section={section}
            aria-haspopup="dialog"
            onClick={() => navigate(`/${section}`)}
          >
            <Sprite name={sprite} />
            <span className="label">{content.nav[section]}</span>
          </button>
        ))}

        <button type="button" className="hotspot extra hotspot-lamp" aria-pressed={lightOn} onClick={() => setLightOn(!lightOn)}>
          <Sprite name="lamp" />
          <span className="label">{extras.lamp}</span>
        </button>

        {(['mug', 'figure'] as const).map((who) => (
          <button
            key={who}
            type="button"
            className={`hotspot extra hotspot-${who}${reaction?.who === who ? ' reacting' : ''}`}
            onClick={() => setReaction({ who, id: Date.now() })}
          >
            <Sprite name={who} />
            <span className="label">{extras[who]}</span>
          </button>
        ))}

        <p className="toast" role="status">
          {reaction && <span key={reaction.id}>{reaction.who === 'mug' ? extras.mugReaction : extras.figureReaction}</span>}
        </p>
      </section>
    </main>
  );
}
