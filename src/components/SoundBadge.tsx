import { useContent } from '../i18n';
import { useMusic } from '../music';
import { Icon } from './MusicPlayer';

type Rects = [number, number, number, number][];
const speaker: Rects = [[1, 4, 2, 2], [3, 3, 1, 4], [4, 2, 1, 6]];
const soundOn: Rects = [...speaker, [6, 3, 1, 4], [8, 2, 1, 6]] as Rects;
const soundOff: Rects = [...speaker, [6, 3, 1, 1], [7, 4, 1, 2], [8, 3, 1, 1], [6, 6, 1, 1], [8, 6, 1, 1]] as Rects;

/** Insignia grande y siempre visible con el estado del sonido, sobre los auriculares. */
export function SoundBadge() {
  const { music } = useContent();
  const { status } = useMusic();
  const caption = { on: music.on, off: music.off, waiting: music.waiting, error: music.error }[status];
  return (
    <>
      <span className={`sound-badge is-${status}`} aria-hidden="true">
        <Icon rects={status === 'on' ? soundOn : status === 'waiting' ? speaker : soundOff} size={34} />
      </span>
      <span className={`sound-caption is-${status}`}>{caption}</span>
    </>
  );
}
