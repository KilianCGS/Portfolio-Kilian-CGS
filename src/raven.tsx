import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

/** Mensajes de la sesión. Los de Corvus guardan solo su tipo: el texto sale del idioma activo. */
export type RavenMessage = { id: number; role: 'user'; text: string } | { id: number; role: 'raven'; kind: 'provisional' };

interface RavenState {
  messages: RavenMessage[];
  pending: boolean;
  ask: (question: string) => void;
}

const RavenContext = createContext<RavenState | null>(null);

export const MAX_QUESTION = 300;
/** Pausa de la respuesta de prueba, para que se vea el estado «en curso». */
const PROVISIONAL_DELAY = 900;

/** Historial temporal de la sesión: vive mientras la página esté abierta y no se guarda en ningún sitio. */
export function RavenProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<RavenMessage[]>([]);
  const [pending, setPending] = useState(false);
  const counter = useRef(0);
  const timer = useRef(0);
  const busy = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const ask = useCallback((question: string) => {
    const text = question.trim().slice(0, MAX_QUESTION);
    if (!text || busy.current) return;
    busy.current = true;
    setMessages((list) => [...list, { id: ++counter.current, role: 'user', text }]);
    setPending(true);
    // Fase 1: respuesta provisional. La de verdad llegará en las fases 2 y 3.
    timer.current = window.setTimeout(() => {
      setMessages((list) => [...list, { id: ++counter.current, role: 'raven', kind: 'provisional' }]);
      setPending(false);
      busy.current = false;
    }, PROVISIONAL_DELAY);
  }, []);

  const value = useMemo(() => ({ messages, pending, ask }), [messages, pending, ask]);
  return <RavenContext.Provider value={value}>{children}</RavenContext.Provider>;
}

export function useRaven() {
  const value = useContext(RavenContext);
  if (!value) throw new Error('useRaven necesita RavenProvider');
  return value;
}
