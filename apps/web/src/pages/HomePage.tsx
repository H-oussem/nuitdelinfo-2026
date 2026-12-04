import { useDocumentTitle } from '../components/useDocumentTitle';
import { ChallengeTree } from '../home/ChallengeTree';
import { LuckyFinds, TimePressesBand } from '../home/Closing';
import { Hero } from '../home/Hero';
import { HowToRead } from '../home/HowToRead';
import { Temple } from '../home/Temple';
import { useT } from '../i18n/LanguageContext';

export function HomePage() {
  const t = useT();
  useDocumentTitle(t.home.title);
  return (
    <>
      <Hero />
      <div aria-hidden="true" className="dentil dentil--section" />

      <Temple />

      <div aria-hidden="true" className="dentil dentil--section" />
      <HowToRead />
      <div aria-hidden="true" className="dentil dentil--section" />
      <ChallengeTree />

      <div aria-hidden="true" className="dentil dentil--section" />
      <LuckyFinds />
      <TimePressesBand />
    </>
  );
}
