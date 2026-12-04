import { createContext, useContext, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Lang } from '../traversee/engine';
import { useTraversee } from '../traversee/TraverseeContext';
import { en } from './en';
import { fr } from './fr';
import type { Messages } from './en';

const MESSAGES: Record<Lang, Messages> = { fr, en };

const LanguageContext = createContext<Lang>('fr');

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { state } = useTraversee();
  const lang = state.lang;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={lang}>{children}</LanguageContext.Provider>
  );
}

export function useLang(): Lang {
  return useContext(LanguageContext);
}

export function useT(): Messages {
  const lang = useLang();
  return MESSAGES[lang];
}
