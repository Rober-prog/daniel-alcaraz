import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { es, ca } from './dictionaries';
import type { TranslationKey } from './dictionaries';
type Lang = 'es' | 'ca';
const Context = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TranslationKey) => string;
}>({ lang: 'es', setLang: () => {}, t: (k) => es[k] });
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return sessionStorage.getItem('da-language') === 'ca' ? 'ca' : 'es';
    } catch {
      return 'es';
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem('da-language', lang);
    } catch {
      /* Language remains usable without storage. */
    }
    document.documentElement.lang = lang;
    document.title = `Salón Daniel Alcaraz · ${lang === 'es' ? 'Tu cabello. Tu esencia.' : 'El teu cabell. La teva essència.'}`;
    const meta = document.querySelector('meta[name="description"]');
    meta?.setAttribute(
      'content',
      lang === 'es'
        ? 'Propuesta privada. Color, forma y cuidado en Olesa de Montserrat. Reservas de demostración.'
        : 'Proposta privada. Color, forma i cura a Olesa de Montserrat. Reserves de demostració.',
    );
  }, [lang]);
  return (
    <Context.Provider value={{ lang, setLang, t: (k) => (lang === 'es' ? es : ca)[k] }}>
      {children}
    </Context.Provider>
  );
}
// Shared hook intentionally colocated with its context.
// eslint-disable-next-line react-refresh/only-export-components
export const useI18n = () => useContext(Context);
