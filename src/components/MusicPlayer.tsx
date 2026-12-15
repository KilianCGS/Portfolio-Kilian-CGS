import { useMusic, musicTrack } from '../music';
import { useContent } from '../i18n';

// Iconos de píxeles: rectángulos sin suavizado, como el resto de la escena.
export function Icon({ rects, size = 20 }: { rects: [number, number, number, number][]; size?: number }) {
  return (
    <svg viewBox="0 0 10 10" width={size} height={size} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {rects.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill="currentColor" />
      ))}
    </svg>
  );
}

type Rects = [number, number, number, number][];
const playIcon: Rects = [[2, 1, 2, 8], [4, 2, 2, 6], [6, 3, 2, 4], [8, 4, 1, 2]];
const pauseIcon: Rects = [[2, 1, 2, 8], [6, 1, 2, 8]];

/** Reproductor discreto: pausa, volumen y crédito. El silencio se maneja con el botón de los auriculares. */
export function MusicPlayer() {
  const { music } = useContent();
  const { status, playing, volume, setVolume, togglePlay } = useMusic();
  return (
    <aside className={`music${playing ? ' is-playing' : ''}`} aria-label={music.label}>
      <button type="button" className="music-button" data-music-control onClick={togglePlay} aria-label={playing ? music.pause : music.play} title={playing ? music.pause : music.play}>
        <Icon rects={playing ? pauseIcon : playIcon} />
      </button>
      <input
        className="music-volume"
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round(volume * 100)}
        data-music-control
        aria-label={music.volume}
        onChange={(event) => setVolume(Number(event.target.value) / 100)}
      />
      <a className="music-credit" href={musicTrack.source} target="_blank" rel="noreferrer" title={music.credit}>
        <span className="music-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="visually-hidden">{music.credit}</span>
      </a>
      <p className="music-error" role="alert">
        {status === 'error' ? music.errorMessage : ''}
      </p>
    </aside>
  );
}
