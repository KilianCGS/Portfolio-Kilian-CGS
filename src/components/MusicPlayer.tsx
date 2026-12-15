import { useEffect, useRef, useState } from 'react';
import { useContent } from '../i18n';

const track = {
  src: '/audio/chill-lofi-inspired.mp3',
  source: 'https://opengameart.org/content/chill-lofi-inspired',
};
const storageKey = 'portfolio-music';

interface Preference {
  volume: number;
  muted: boolean;
}

function readPreference(): Preference {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Partial<Preference> | null;
    return {
      volume: typeof saved?.volume === 'number' ? Math.min(1, Math.max(0, saved.volume)) : 0.4,
      muted: saved?.muted === true,
    };
  } catch {
    return { volume: 0.4, muted: false };
  }
}

// Iconos de píxeles: rectángulos sin suavizado, como el resto de la escena.
function Icon({ rects }: { rects: [number, number, number, number][] }) {
  return (
    <svg viewBox="0 0 10 10" width="20" height="20" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {rects.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill="currentColor" />
      ))}
    </svg>
  );
}

const playIcon: [number, number, number, number][] = [[2, 1, 2, 8], [4, 2, 2, 6], [6, 3, 2, 4], [8, 4, 1, 2]];
const pauseIcon: [number, number, number, number][] = [[2, 1, 2, 8], [6, 1, 2, 8]];
const speaker: [number, number, number, number][] = [[1, 4, 2, 2], [3, 3, 1, 4], [4, 2, 1, 6]];
const soundIcon = [...speaker, [6, 3, 1, 4], [8, 2, 1, 6]] as [number, number, number, number][];
const mutedIcon = [...speaker, [6, 3, 1, 1], [7, 4, 1, 2], [8, 3, 1, 1], [6, 6, 1, 1], [8, 6, 1, 1]] as [number, number, number, number][];

/** El elemento de audio vive en la raíz de la app: abrir o cerrar paneles no lo reinicia. */
export function MusicPlayer() {
  const { music } = useContent();
  const audio = useRef<HTMLAudioElement>(null);
  const [{ volume, muted }, setPreference] = useState<Preference>(readPreference);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!audio.current) return;
    audio.current.volume = volume;
    audio.current.muted = muted;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ volume, muted }));
    } catch {
      // Sin almacenamiento: la preferencia vale solo para esta visita.
    }
  }, [volume, muted]);

  const toggle = async () => {
    const element = audio.current;
    if (!element) return;
    if (element.paused) {
      try {
        await element.play();
      } catch {
        setPlaying(false);
      }
    } else {
      element.pause();
    }
  };

  return (
    <aside className={`music${playing ? ' is-playing' : ''}`} aria-label={music.label}>
      <audio
        ref={audio}
        src={track.src}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" className="music-button" onClick={toggle} aria-label={playing ? music.pause : music.play} title={playing ? music.pause : music.play}>
        <Icon rects={playing ? pauseIcon : playIcon} />
      </button>
      <button
        type="button"
        className="music-button"
        aria-pressed={muted}
        onClick={() => setPreference({ volume, muted: !muted })}
        aria-label={muted ? music.unmute : music.mute}
        title={muted ? music.unmute : music.mute}
      >
        <Icon rects={muted ? mutedIcon : soundIcon} />
      </button>
      <input
        className="music-volume"
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(volume * 100)}
        aria-label={music.volume}
        onChange={(event) => setPreference({ volume: Number(event.target.value) / 100, muted: false })}
      />
      <a className="music-credit" href={track.source} target="_blank" rel="noreferrer" title={music.credit}>
        <span className="music-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="visually-hidden">{music.credit}</span>
      </a>
    </aside>
  );
}
