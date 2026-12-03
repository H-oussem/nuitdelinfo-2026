import { useEffect } from 'react';
import { fr } from '../i18n/fr';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = fr.pageTitle(title);
  }, [title]);
}
