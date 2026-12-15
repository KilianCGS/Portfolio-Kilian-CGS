import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { en } from './content/en';
import { es } from './content/es';
import type { Content, Lang } from './content/types';

const dictionaries: Record<Lang, Content> = { es, en };
const storageKey = 'portfolio-lang';

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    // Sin almacenamiento disponible: se usa el idioma del navegador.
  }
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
}

interface LanguageValue {
  lang: Lang;
  content: Content;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.querySelector('meta[name="description"]')?.setAttribute('content', dictionaries[lang].description);
  }, [lang]);

  const value = useMemo<LanguageValue>(
    () => ({
      lang,
      content: dictionaries[lang],
      setLang: (next) => {
        setLangState(next);
        try {
          localStorage.setItem(storageKey, next);
        } catch {
          // Preferencia no guardada; el cambio sigue valiendo en esta visita.
        }
      },
    }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('LanguageProvider ausente');
  return value;
}

export const useContent = () => useLanguage().content;
export { useLanguage };
