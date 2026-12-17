/** Adornos del chat de Corvus: todo decorativo (aria-hidden) salvo el avatar, que va con texto alternativo vacío. */

export function RavenAvatar() {
  return (
    <span className="raven-avatar" aria-hidden="true">
      <img src="/images/corvus-avatar.png" alt="" width={84} height={84} />
    </span>
  );
}

/** Pluma pequeña de las preguntas sugeridas. */
export function FeatherIcon() {
  return (
    <svg className="icon-feather" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
      <path d="M17 2C9 2 4.5 6.5 4.5 12.5c0 1.4.3 2.5.7 3.4L2 18.5l.9.9 3-3.1c.9.4 2 .7 3.4.7C15.5 17 18 10.5 17 2Z" fill="currentColor" opacity=".85" />
      <path d="M6 15.5C8 11 11 8 14.5 5.5" stroke="#17121f" strokeWidth="1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function InfoIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 9v5M10 6v1.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}

export function SendIcon() {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M2 9.5 18 2l-4 16-4.2-5.6L2 9.5Zm7.8 3L18 2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Pluma grande de las esquinas superiores. `flip` la gira para la esquina derecha. */
function CornerFeather({ flip }: { flip?: boolean }) {
  return (
    <svg className={`raven-feather${flip ? ' flip' : ''}`} viewBox="0 0 90 120" aria-hidden="true" focusable="false">
      <path d="M8 6c34 4 70 30 78 100-22-14-36-26-48-48C26 38 14 24 8 6Z" fill="#5d4290" opacity=".9" />
      <path d="M8 6c26 22 52 52 78 100" stroke="#cdbcf0" strokeWidth="1.4" fill="none" opacity=".75" />
      <path d="M22 22l14 4M32 36l16 2M42 52l16 0M52 68l14-2M62 84l12-4" stroke="#1a1426" strokeWidth="1.6" opacity=".7" />
    </svg>
  );
}

/** Esquinas con motivo medieval (rombo y escuadra). */
function Corner({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  return (
    <svg className={`raven-corner ${position}`} viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <path d="M2 34V2h32" fill="none" stroke="#cdbcf0" strokeWidth="2" />
      <path d="M8 28V8h20" fill="none" stroke="#8f78c4" strokeWidth="1" />
      <path d="M2 2l6 6" stroke="#cdbcf0" strokeWidth="1.2" />
      <rect x="11" y="11" width="4" height="4" fill="#cdbcf0" transform="rotate(45 13 13)" />
    </svg>
  );
}

export function RavenFrame() {
  return (
    <>
      <CornerFeather />
      <CornerFeather flip />
      <Corner position="tl" />
      <Corner position="tr" />
      <Corner position="bl" />
      <Corner position="br" />
    </>
  );
}
