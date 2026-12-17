import { useEffect, useState, type CSSProperties } from 'react';
import { corvus } from '../scene';

const OPEN = 0;
const HALF = 1;
const CLOSED = 2;
const LEVEL = 1; // inclinación 0°
const LOOK_UP = 0;
const CURIOUS = 3;

const wait = (min: number, max: number) => min + Math.random() * (max - min);

/** Preferencia de movimiento reducido, al día si el usuario la cambia con la página abierta. */
function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/**
 * Fotograma de Corvus. Siempre está posado en el mismo sitio: solo parpadea e inclina la cabeza.
 * Con movimiento reducido se queda en su pose de reposo.
 */
export function useCorvusFrame(attentive: boolean) {
  const reduced = useReducedMotion();
  const [tilt, setTilt] = useState(LEVEL);
  const [eye, setEye] = useState(OPEN);

  // Parpadeos aislados o dobles, cada pocos segundos.
  useEffect(() => {
    if (reduced) return;
    let timer = 0;
    const steps = (list: [number, number][], done: () => void) => {
      const [first, ...rest] = list;
      if (!first) return done();
      setEye(first[0]);
      timer = window.setTimeout(() => steps(rest, done), first[1]);
    };
    const schedule = () => {
      timer = window.setTimeout(() => {
        const blink: [number, number][] = [[HALF, 60], [CLOSED, 90], [HALF, 60], [OPEN, 0]];
        const twice = Math.random() < 0.25;
        steps(twice ? [...blink.slice(0, 3), [OPEN, 140], ...blink] : blink, schedule);
      }, wait(3000, 7000));
    };
    schedule();
    return () => {
      window.clearTimeout(timer);
      setEye(OPEN);
    };
  }, [reduced]);

  // De vez en cuando, una pequeña inclinación de cabeza que dura un par de segundos.
  useEffect(() => {
    if (reduced) return;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setTilt(Math.random() < 0.7 ? 2 : LOOK_UP);
        timer = window.setTimeout(() => {
          setTilt(LEVEL);
          schedule();
        }, wait(1800, 3200));
      }, wait(8000, 16000));
    };
    schedule();
    return () => {
      window.clearTimeout(timer);
      setTilt(LEVEL);
    };
  }, [reduced]);

  // Al acercarse el ratón o el foco, inclina la cabeza con curiosidad.
  const shown = attentive && !reduced ? CURIOUS : tilt;
  return shown * 3 + eye;
}

/** Dibuja a Corvus en una caja posicionada por porcentajes, sobre la escena o dentro de un recorte. */
export function CorvusSprite({ frame, style }: { frame: number; style: CSSProperties }) {
  return (
    <span className="corvus" aria-hidden="true" style={style}>
      <span
        className="corvus-body"
        style={{
          backgroundImage: `url(${corvus.src})`,
          backgroundSize: `${corvus.frames * 100}% 100%`,
          backgroundPosition: `${(frame / (corvus.frames - 1)) * 100}% 0`,
        }}
      />
    </span>
  );
}
