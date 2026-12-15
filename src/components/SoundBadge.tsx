import type { CSSProperties } from 'react';
import { useContent } from '../i18n';
import { useMusic } from '../music';
import { Icon } from './MusicPlayer';

type Rects = [number, number, number, number][];
const speaker: Rects = [[1, 4, 2, 2], [3, 3, 1, 4], [4, 2, 1, 6]];
const soundOn: Rects = [...speaker, [6, 3, 1, 4], [8, 2, 1, 6]] as Rects;
const soundOff: Rects = [...speaker, [6, 3, 1, 1], [7, 4, 1, 2], [8, 3, 1, 1], [6, 6, 1, 1], [8, 6, 1, 1]] as Rects;

/** Texto del estado del sonido, para la etiqueta del botón. */
export function useSoundCaption() {
  const { music } = useContent();
  const { status } = useMusic();
  return { on: music.on, off: music.off, waiting: music.waiting, error: music.error }[status];
}

/** Icono pequeño de sonido activado o silenciado, centrado sobre los auriculares. */
export function SoundBadge({ className, style }: { className: string; style?: CSSProperties }) {
  const { status } = useMusic();
  return (
    <span className={`sound-badge ${className} is-${status}`} style={style} aria-hidden="true">
      <Icon rects={status === 'on' ? soundOn : status === 'waiting' ? speaker : soundOff} size={18} />
    </span>
  );
}
