import type { Lang } from '../content/types';
import { useLanguage } from '../i18n';

const languages: { code: Lang; label: string; name: string }[] = [
  { code: 'es', label: 'ES', name: 'Español' },
  { code: 'en', label: 'EN', name: 'English' },
];

export function LanguageSwitch() {
  const { content, lang, setLang } = useLanguage();
  return (
    <div className="lang" role="group" aria-label={content.ui.language}>
      {languages.map(({ code, label, name }) => (
        <button key={code} type="button" lang={code} aria-pressed={lang === code} aria-label={name} onClick={() => setLang(code)}>
          {label}
        </button>
      ))}
    </div>
  );
}
