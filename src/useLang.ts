import { useEffect, useState } from 'react';
import { detectLang, type Lang } from './resume.ts';

/** Current language, saved in localStorage and set on <html lang>. Shared by both pages. */
export function useLang() {
  const [lang, setLang] = useState<Lang>(detectLang);

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }, [lang]);

  return [lang, setLang] as const;
}
