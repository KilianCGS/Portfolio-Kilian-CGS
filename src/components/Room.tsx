import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Section } from '../content/types';
import { useContent } from '../i18n';
import { useMusic } from '../music';
import { CorvusSprite, useCorvusFrame } from './Corvus';
import { Icon, MusicPlayer } from './MusicPlayer';
import { SoundBadge, useSoundCaption } from './SoundBadge';
import { navigate } from '../router';
import { corvus, image, labelSide, monitorPortrait, objects, screen, soundBadgeCenter, sprites, type ObjectId, type Rect } from '../scene';

type Rects = [number, number, number, number][];
// Iconos de píxeles de los tres botones pequeños de la composición móvil.
const lampIcon: Rects = [[3, 1, 4, 1], [2, 2, 6, 2], [4, 4, 2, 1], [4, 5, 2, 3], [2, 8, 6, 1]];
const mugIcon: Rects = [[3, 0, 1, 2], [5, 0, 1, 2], [2, 3, 5, 5], [7, 4, 1, 1], [8, 4, 1, 3], [7, 6, 1, 1]];

const links: { section: Section; id: ObjectId }[] = [
  { section: 'proyectos', id: 'monitorLeft' },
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

/** Lo que se dibuja encima de la ilustración en cada monitor; en la composición móvil también va dentro de su recorte. */
const overlays: Partial<Record<ObjectId, { src: string; area: Rect; skew?: [number, number] }>> = {
  monitorLeft: monitorPortrait,
  monitorRight: screen,
};

function Crop({ id, rect, children }: { id?: ObjectId; rect?: Rect; children?: ReactNode }) {
  const [x, y, width, height] = rect ?? objects[id!].crop;
  const overlay = id ? overlays[id] : undefined;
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
    >
      {children}
      {overlay && (
        <img
          className="crop-overlay"
          src={overlay.src}
          alt=""
          style={{
            left: `${((overlay.area[0] - x) / width) * 100}%`,
            top: `${((overlay.area[1] - y) / height) * 100}%`,
            width: `${(overlay.area[2] / width) * 100}%`,
            height: `${(overlay.area[3] / height) * 100}%`,
            transform: overlay.skew ? `matrix(1, ${overlay.skew[0]}, ${overlay.skew[1]}, 1, 0, 0)` : undefined,
          }}
        />
      )}
    </span>
  );
}

/** Coloca cada etiqueta junto a su objeto sin salirse del hueco visible de la escena (ni de la barra superior). */
function placeLabels(viewport: HTMLElement) {
  const bounds = viewport.getBoundingClientRect();
  const margin = 8;
  const gap = 6;
  viewport.querySelectorAll<HTMLElement>('.hotspot').forEach((button) => {
    const label = button.querySelector<HTMLElement>('.label');
    if (!label) return;
    if (getComputedStyle(label).position !== 'absolute') {
      label.removeAttribute('style'); // composición móvil: la etiqueta va dentro de la tarjeta
      return;
    }
    const box = button.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = label;
    const spots = { top: box.top - height - gap, bottom: box.bottom + gap, center: box.top + box.height / 2 - height / 2 };
    const prefer = button.dataset.label as keyof typeof spots;
    const order = [prefer, ...(['bottom', 'top', 'center'] as const).filter((side) => side !== prefer)];
    const minY = bounds.top + margin;
    const maxY = bounds.bottom - margin - height;
    const side = order.find((candidate) => spots[candidate] >= minY && spots[candidate] <= maxY) ?? 'center';
    const y = Math.min(maxY, Math.max(minY, spots[side]));
    const x = Math.min(bounds.right - margin - width, Math.max(bounds.left + margin, box.left + box.width / 2 - width / 2));
    label.style.left = `${x - box.left}px`;
    label.style.top = `${y - box.top}px`;
    label.style.bottom = 'auto';
    label.style.transform = 'none';
  });
}

export function Room() {
  const content = useContent();
  const { status, toggleSound, needsGesture } = useMusic();
  const soundCaption = useSoundCaption();
  // Posición del icono de sonido sobre la zona pulsable de los auriculares (escritorio).
  const [hx, hy, hw, hh] = objects.headphones.area;
  const badgeOnRoom = { left: percent(soundBadgeCenter[0] - hx, hw), top: percent(soundBadgeCenter[1] - hy, hh) };
  const viewport = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const update = () => placeLabels(element);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [content]);

  const [lightOn, setLightOn] = useState(true);
  // Corvus inclina la cabeza cuando el ratón o el foco están sobre él.
  const [attentive, setAttentive] = useState(false);
  const corvusFrame = useCorvusFrame(attentive);
  const [cx, cy, cw, ch] = corvus.area;
  const [kx, ky, kw, kh] = corvus.crop;
  // Cada número nuevo reinicia el aviso de la taza.
  const [reaction, setReaction] = useState(0);
  const { extras } = content;
  const linkButton = ({ section, id }: { section: Section; id: ObjectId }) => (
    <button
      key={section}
      type="button"
      className={`hotspot hotspot-${id}`}
      style={place(objects[id].area)}
      data-section={section}
      data-label={labelSide[id]}
      aria-haspopup="dialog"
      onClick={() => navigate(`/${section}`)}
    >
      <Crop id={id} />
      <Glow id={id} />
      <span className="label">
        {id === 'monitorLeft' && <span className="visually-hidden">{extras.monitorLeftHint}: </span>}
        {content.nav[section]}
      </span>
    </button>
  );



  useEffect(() => {
    if (!reaction) return;
    const timer = window.setTimeout(() => setReaction(0), 3000);
    return () => window.clearTimeout(timer);
  }, [reaction]);

  return (
    <main className="viewport" ref={viewport}>
      <h1 className="visually-hidden">
        {content.name} — {content.title}
      </h1>
      <section className={`stage${lightOn ? '' : ' lights-off'}`} aria-label={content.ui.room}>
        <div className="scene">
          <img className="room-image" src={image.src} width={image.width} height={image.height} alt="" />
          <img className="screen" src={screen.src} style={{ ...place(screen.area), transform: `matrix(1, ${screen.skew[0]}, ${screen.skew[1]}, 1, 0, 0)` }} alt="" />
          <img className="monitor-portrait" src={monitorPortrait.src} style={place(monitorPortrait.area)} alt="" />
          <CorvusSprite
            frame={corvusFrame}
            style={{ left: percent(cx, image.width), top: percent(cy, image.height), width: percent(cw, image.width), height: percent(ch, image.height) }}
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
        </div>

        {linkButton(links[0])}

        <button
          type="button"
          className="hotspot hotspot-monitorRight"
          data-label={labelSide.monitorRight}
          style={place(objects.monitorRight.area)}
          aria-haspopup="dialog"
          onClick={() => navigate('/proyectos/unusual-plague')}
        >
          <Crop id="monitorRight" />
          <Glow id="monitorRight" />
          <span className="label">
            <span className="visually-hidden">{extras.monitorRightHint}: </span>
            {extras.monitorRight}
          </span>
        </button>

        {links.slice(1).map(linkButton)}


        <button
          type="button"
          className="hotspot extra hotspot-figure"
          data-section="contacto"
          data-label={labelSide.figure}
          style={place(objects.figure.area)}
          aria-haspopup="dialog"
          onClick={() => navigate('/contacto')}
        >
          <Crop id="figure" />
          <Glow id="figure" />
          <span className="label">
            <span className="visually-hidden">{extras.figureHint}: </span>
            {content.nav.contacto}
          </span>
        </button>

        <button
          type="button"
          className="hotspot extra hotspot-corvus"
          data-section="cuervo"
          data-label="top"
          style={place([cx - 6, cy - 4, cw + 12, ch + 8])}
          aria-haspopup="dialog"
          onClick={() => navigate('/cuervo')}
          onPointerEnter={() => setAttentive(true)}
          onPointerLeave={() => setAttentive(false)}
          onFocus={() => setAttentive(true)}
          onBlur={() => setAttentive(false)}
        >
          <Crop rect={corvus.crop}>
            <CorvusSprite
              frame={corvusFrame}
              style={{ left: `${((cx - kx) / kw) * 100}%`, top: `${((cy - ky) / kh) * 100}%`, width: `${(cw / kw) * 100}%`, height: `${(ch / kh) * 100}%` }}
            />
          </Crop>
          <span className="label">
            <span className="visually-hidden">{content.raven.hint}: </span>
            {content.raven.label}
          </span>
        </button>

        <div className="play-heading">
          <h2>{content.play.title}</h2>
          <p>{content.play.subtitle}</p>
        </div>

        <button
          type="button"
          className="hotspot extra hotspot-lamp"
          data-label={labelSide.lamp}
          style={place(objects.lamp.area)}
          aria-pressed={lightOn}
          onClick={() => setLightOn(!lightOn)}
        >
          <Glow id="lamp" />
          <span className="label">{extras.lamp}</span>
          <span className="chip-icon" aria-hidden="true">
            <Icon rects={lampIcon} size={24} />
          </span>
          <span className="chip-label">{content.play.light}</span>
        </button>

        <button
          type="button"
          className="hotspot extra hotspot-mug"
          data-label={labelSide.mug}
          style={place(objects.mug.area)}
          onClick={() => setReaction(Date.now())}
        >
          <Glow id="mug" />
          <span className="label">{extras.mug}</span>
          <span className="chip-icon" aria-hidden="true">
            <Icon rects={mugIcon} size={24} />
          </span>
          <span className="chip-label">{content.play.coffee}</span>
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={status === 'on'}
          className={`hotspot hotspot-headphones${needsGesture ? ' is-hint' : ''}`}
          data-label={labelSide.headphones}
          data-music-control
          style={place(objects.headphones.area)}
          aria-label={needsGesture ? `${content.music.switchLabel}: ${soundCaption}` : content.music.switchLabel}
          onClick={toggleSound}
        >
          <Glow id="headphones" />
          <SoundBadge className="on-room" style={badgeOnRoom} />
          <span className="label">{soundCaption}</span>
          <SoundBadge className="on-chip" />
          <span className="chip-label">{soundCaption}</span>
        </button>

        <MusicPlayer />
      </section>
      <p className="toast" role="status">
        {reaction > 0 && <span key={reaction}>{extras.mugReaction}</span>}
      </p>
    </main>
  );
}
