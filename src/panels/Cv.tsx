import type { Lang } from '../content/types';
import { useContent } from '../i18n';

// Detecta los PDF públicos presentes en src/assets/cv. Si falta alguno, esa opción no se ofrece.
const files = import.meta.glob('../assets/cv/*.pdf', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const urlFor = (lang: Lang) => Object.entries(files).find(([path]) => path.toUpperCase().endsWith(`-${lang.toUpperCase()}.PDF`))?.[1];

export function Cv() {
  const { cv } = useContent();
  const options: { lang: Lang; label: string }[] = [
    { lang: 'es', label: cv.spanish },
    { lang: 'en', label: cv.english },
  ];
  return (
    <>
      <p className="lead">{cv.intro}</p>
      <ul className="cv-options">
        {options.map(({ lang, label }) => {
          const url = urlFor(lang);
          return (
            <li key={lang} className="cv-option">
              <h3 lang={lang}>{label}</h3>
              {url ? (
                <>
                  <a className="cv-preview" href={url} target="_blank" rel="noreferrer" tabIndex={-1}>
                    <img src={`/images/cv/cv-${lang}.jpg`} alt={cv.previewAlt[lang]} loading="lazy" />
                  </a>
                  <p className="actions">
                    <a className="button primary" href={url} target="_blank" rel="noreferrer">
                      {cv.view} ↗
                      <span className="visually-hidden"> ({label})</span>
                    </a>
                    <a className="button" href={url} download={`Kilian-Garcia-Santana-CV-${lang.toUpperCase()}.pdf`}>
                      {cv.download}
                      <span className="visually-hidden"> ({label})</span>
                    </a>
                  </p>
                </>
              ) : (
                <p className="note">{cv.unavailable}</p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="note">{cv.privacy}</p>
    </>
  );
}
