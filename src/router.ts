import { useSyncExternalStore } from 'react';

// state.depth = pasos de historial que separan la vista actual de la habitación.
const depth = (): number => window.history.state?.depth ?? 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

// Con un enlace directo se pone la habitación debajo, para que Atrás y Cerrar lleven a ella.
if (window.history.state?.depth === undefined) {
  const { pathname } = window.location;
  window.history.replaceState({ depth: 0 }, '', '/');
  if (pathname !== '/') window.history.pushState({ depth: 1 }, '', pathname);
}

window.addEventListener('popstate', emit);

export function navigate(to: string) {
  if (to === window.location.pathname) return;
  window.history.pushState({ depth: depth() + 1 }, '', to);
  emit();
}

export function closeToRoom() {
  if (depth() > 0) window.history.go(-depth());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function usePath() {
  return useSyncExternalStore(subscribe, () => window.location.pathname);
}
