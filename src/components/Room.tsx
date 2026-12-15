import { useEffect, useState, type CSSProperties } from 'react';
import type { Section } from '../content/types';
import { useContent } from '../i18n';
import { navigate } from '../router';
import { image, objects, portrait, screen, sprites, type ObjectId, type Rect } from '../scene';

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

/** Silueta luminosa, colocada respecto a la zona pulsable de su objeto. */
function Glow({ id }: { id: ObjectId }) {
  const [x, y, width, height] = objects[id].area;
  const [gx, gy, gw, gh] = objects[id].glow;
  return (
    <img
      className="glow"
      src={`/images/glow/${id}.png`}
      alt=""
      style={{ left: percent(gx - x, width), top: percent(gy - y, height), width: percent(gw, width), height: percent(gh, height) }}
    />
  );
}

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
  const content = useContent();
  const [lightOn, setLightOn] = useState(true);
  // Cada número nuevo reinicia el aviso de la taza.
  const [reaction, setReaction] = useState(0);
  const { extras } = content;

  useEffect(() => {
    if (!reaction) return;
    const timer = window.setTimeout(() => setReaction(0), 3000);
    return () => window.clearTimeout(timer);
  }, [reaction]);

  return (
    <main className="viewport">
      <h1 className="visually-hidden">
        {content.name} — {content.title}
      </h1>
      <section className={`stage${lightOn ? '' : ' lights-off'}`} aria-label={content.ui.room}>
        <img className="room-image" src={image.src} width={image.width} height={image.height} alt="" />
        <img className="screen" src={screen.src} style={{ ...place(screen.area), transform: `matrix(1, ${screen.skew[0]}, ${screen.skew[1]}, 1, 0, 0)` }} alt="" />
        <img
          className="portrait"
          src={portrait.src}
          style={{ ...place(portrait.area), transform: `matrix(1, ${portrait.skew}, 0, 1, 0, 0)` }}
          alt={content.ui.portraitAlt}
        />
        <div className="effects" aria-hidden="true">
          <span className="darkness" />
          {sprites.map(({ id, area, frames, seconds }) => (
            <span
              key={id}
              className={`sprite sprite-${id}`}
              style={{
                ...place(area),
                backgroundImage: `url(/images/sprites/${id}.png)`,
                backgroundSize: `${frames * 100}% 100%`,
                animation: `frames ${seconds}s steps(${frames}, jump-none) infinite`,
              }}
            />
          ))}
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
            <Glow id={id} />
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
          <Glow id="lamp" />
          <span className="label">{extras.lamp}</span>
        </button>

        <button type="button" className="hotspot extra hotspot-figure" style={place(objects.figure.area)} onClick={() => navigate('/proyectos/unusual-plague')}>
          <Crop id="figure" />
          <Glow id="figure" />
          <span className="label">
            <span className="visually-hidden">{extras.figureHint}: </span>
            {extras.figure}
          </span>
        </button>

        <button type="button" className="hotspot extra hotspot-mug" style={place(objects.mug.area)} onClick={() => setReaction(Date.now())}>
          <Crop id="mug" />
          <Glow id="mug" />
          <span className="label">{extras.mug}</span>
        </button>
      </section>
      <p className="toast" role="status">
        {reaction > 0 && <span key={reaction}>{extras.mugReaction}</span>}
      </p>
    </main>
  );
}
