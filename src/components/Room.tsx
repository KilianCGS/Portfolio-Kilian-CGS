import { useEffect, useState, type CSSProperties } from 'react';
import { content } from '../content';
import type { Section } from '../content/types';
import { navigate } from '../router';
import { image, objects, type ObjectId, type Rect } from '../scene';

const links: { section: Section; id: ObjectId }[] = [
  { section: 'proyectos', id: 'computer' },
  { section: 'contacto', id: 'window' },
  { section: 'trayectoria', id: 'board' },
  { section: 'sobre-mi', id: 'notebook' },
  { section: 'cv', id: 'drawer' },
];

const percent = (value: number, total: number) => `${(value / total) * 100}%`;

/** Sitúa un elemento sobre la imagen; sigue alineado a cualquier tamaño. */
const place = ([x, y, width, height]: Rect) =>
  ({
    '--x': percent(x, image.width),
    '--y': percent(y, image.height),
    '--w': percent(width, image.width),
    '--h': percent(height, image.height),
  }) as CSSProperties;

function Crop({ id }: { id: ObjectId }) {
  const [x, y, width, height] = objects[id].crop;
  return (
    <span
      className="crop"
      aria-hidden="true"
      style={{
        aspectRatio: `${width} / ${height}`,
        backgroundImage: `url(${image.src})`,
        backgroundSize: `${(image.width / width) * 100}% auto`,
        backgroundPosition: `${percent(x, image.width - width)} ${percent(y, image.height - height)}`,
      }}
    />
  );
}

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
        <img className="room-image" src={image.src} width={image.width} height={image.height} alt="" />
        <div className="effects" aria-hidden="true">
          <span className="darkness" />
          <span className="lamp-glow" />
          <span className="moon-glow" />
          <span className="screen-glow" />
        </div>

        {links.map(({ section, id }) => (
          <button
            key={section}
            type="button"
            className={`hotspot hotspot-${id}`}
            style={place(objects[id].area)}
            data-section={section}
            aria-haspopup="dialog"
            onClick={() => navigate(`/${section}`)}
          >
            <Crop id={id} />
            <span className="label">{content.nav[section]}</span>
          </button>
        ))}

        <button
          type="button"
          className="hotspot extra hotspot-lamp"
          style={place(objects.lamp.area)}
          aria-pressed={lightOn}
          onClick={() => setLightOn(!lightOn)}
        >
          <Crop id="lamp" />
          <span className="label">{extras.lamp}</span>
        </button>

        {(['figure', 'mug'] as const).map((who) => (
          <button
            key={who}
            type="button"
            className={`hotspot extra hotspot-${who}${reaction?.who === who ? ' reacting' : ''}`}
            style={place(objects[who].area)}
            onClick={() => setReaction({ who, id: Date.now() })}
          >
            <Crop id={who} />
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
