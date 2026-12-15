import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export const musicTrack = {
  src: '/audio/chill-lofi-inspired.mp3',
  source: 'https://opengameart.org/content/chill-lofi-inspired',
};

const storageKey = 'portfolio-music';

interface Preference {
  volume: number;
  /** El visitante eligió silencio. */
  muted: boolean;
  /** El visitante pausó la música. */
  paused: boolean;
}

function readPreference(): Preference {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Partial<Preference> | null;
    return {
      volume: typeof saved?.volume === 'number' ? Math.min(1, Math.max(0, saved.volume)) : 0.7,
      muted: saved?.muted === true,
      paused: saved?.paused === true,
    };
  } catch {
    return { volume: 0.7, muted: false, paused: false };
  }
}

/** on: suena · off: silencio elegido · waiting: falta la primera interacción del navegador · error: no se pudo reproducir. */
export type SoundStatus = 'on' | 'off' | 'waiting' | 'error';

interface MusicValue {
  status: SoundStatus;
  playing: boolean;
  /** El navegador ha bloqueado el arranque automático y se espera un gesto; con silencio o pausa elegidos, nunca. */
  needsGesture: boolean;
  volume: number;
  setVolume: (volume: number) => void;
  /** Activa el sonido o lo silencia, sin reiniciar la canción. Es lo único que hace el botón de los auriculares. */
  toggleSound: () => void;
  togglePlay: () => void;
}

const MusicContext = createContext<MusicValue | null>(null);

/**
 * El elemento de audio vive aquí, en la raíz: abrir paneles o cambiar de idioma no lo reinicia.
 * Al entrar se intenta reproducir; si el navegador lo bloquea, se reintenta con cada gesto del visitante hasta que
 * arranca, y nunca si este había elegido silencio o pausa.
 */
export function MusicProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [preference, setPreference] = useState<Preference>(readPreference);
  const preferenceRef = useRef(preference);
  preferenceRef.current = preference;
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const save = useCallback((next: Preference) => {
    preferenceRef.current = next;
    setPreference(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Sin almacenamiento: la preferencia vale solo para esta visita.
    }
  }, []);

  useEffect(() => {
    if (!audio.current) return;
    audio.current.volume = preference.volume;
    audio.current.muted = preference.muted;
  }, [preference.volume, preference.muted]);

  const start = useCallback(async () => {
    const element = audio.current;
    if (!element) return false;
    try {
      await element.play();
      setFailed(false);
      setBlocked(false);
      return true;
    } catch (error) {
      const name = (error as DOMException).name;
      // NotAllowedError: el navegador exige un gesto del visitante. AbortError: una carga o pausa interrumpió la orden.
      if (name === 'NotAllowedError') setBlocked(true);
      if (name !== 'NotAllowedError' && name !== 'AbortError') {
        console.warn('No se pudo reproducir la música:', error);
        setFailed(true);
      }
      return false;
    }
  }, []);

  useEffect(() => {
    const silent = () => preferenceRef.current.muted || preferenceRef.current.paused;
    if (silent()) return;
    // Los navegadores móviles solo dan por válido el final del gesto (toque completo), no su inicio: se escuchan
    // pointerup, touchend, click y teclas, y los oyentes solo se retiran cuando la reproducción ha arrancado.
    const gestures = ['pointerup', 'touchend', 'click', 'keydown'] as const;
    let finished = false;
    let trying = false;
    const stop = () => gestures.forEach((name) => window.removeEventListener(name, onGesture, true));
    async function onGesture(event: Event) {
      if (finished || trying) return;
      // Los controles de música gestionan su propia acción.
      if ((event.target as Element | null)?.closest?.('[data-music-control]')) return;
      // Las teclas modificadoras o Escape solas no activan el audio.
      if (event instanceof KeyboardEvent && ['Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(event.key)) return;
      if (silent()) {
        finished = true;
        stop();
        return;
      }
      trying = true;
      const started = await start();
      trying = false;
      if (started) {
        finished = true;
        stop();
      }
      // Si se bloquea, los oyentes siguen activos: el siguiente evento del mismo gesto (p. ej. click tras pointerup) reintenta.
    }
    void start().then((started) => {
      if (started) {
        finished = true;
        stop();
      }
    });
    gestures.forEach((name) => window.addEventListener(name, onGesture, true));
    return stop;
  }, [start]);

  const value = useMemo<MusicValue>(() => {
    const status: SoundStatus = failed ? 'error' : playing && !preference.muted ? 'on' : preference.muted || preference.paused ? 'off' : 'waiting';
    return {
      status,
      playing,
      needsGesture: blocked && !playing && !preference.muted && !preference.paused && !failed,
      volume: preference.volume,
      setVolume: (volume) => save({ ...preferenceRef.current, volume, muted: false }),
      toggleSound: () => {
        const current = preferenceRef.current;
        if (playing && !current.muted) {
          save({ ...current, muted: true });
          return;
        }
        if (audio.current) audio.current.muted = false;
        save({ ...current, muted: false, paused: false });
        void start();
      },
      togglePlay: () => {
        const element = audio.current;
        if (!element) return;
        if (element.paused) {
          element.muted = false;
          save({ ...preferenceRef.current, muted: false, paused: false });
          void start();
        } else {
          element.pause();
          save({ ...preferenceRef.current, paused: true });
        }
      },
    };
  }, [blocked, failed, playing, preference, save, start]);

  return (
    <MusicContext.Provider value={value}>
      <audio
        ref={audio}
        src={musicTrack.src}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onCanPlay={() => setFailed(false)}
        onError={() => setFailed(true)}
      />
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const value = useContext(MusicContext);
  if (!value) throw new Error('MusicProvider ausente');
  return value;
}
