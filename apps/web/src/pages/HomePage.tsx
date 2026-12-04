import { useDocumentTitle } from '../components/useDocumentTitle';
import { ChallengeTree } from '../home/ChallengeTree';
import { LuckyFinds, TimePressesBand } from '../home/Closing';
import { Hero } from '../home/Hero';
import { HowToRead } from '../home/HowToRead';
import { Temple } from '../home/Temple';
import { Threads } from '../home/Threads';
import { Voyage } from '../home/Voyage';
import { useT } from '../i18n/LanguageContext';

export function HomePage() {
  const t = useT();
  useDocumentTitle(t.home.title);
  return (
    <>
      <Hero />
      <div aria-hidden="true" className="dentil dentil--section" />
      <Voyage />
      <div aria-hidden="true" className="dentil dentil--section" />
      <Temple />

      <div aria-hidden="true" className="dentil dentil--section" />
      <HowToRead />
      <div aria-hidden="true" className="dentil dentil--section" />
      <Threads />
      <div aria-hidden="true" className="dentil dentil--section" />
      <ChallengeTree />

      <div aria-hidden="true" className="dentil dentil--section" />
      <LuckyFinds />
      <TimePressesBand />
    </>
  );
}
