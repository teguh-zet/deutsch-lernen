import { useEffect, useState } from 'react';
import { BookOpenText, Ellipsis, House, Layers, MessagesSquare } from 'lucide-react';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { cx } from './components/ui';
import { StopSpeechFab } from './components/Speak';
import { isNative } from './services/platform';
import { requestPersistentStorage } from './services/storage';
import { streakNow, todayLog, useStore } from './store/useStore';
import { useNav, type Route, type Tab } from './store/nav';
import { TodayScreen } from './features/today/TodayScreen';
import { VocabScreen } from './features/vocab/VocabScreen';
import { SrsSession } from './features/vocab/SrsSession';
import { GenderTrainer } from './features/vocab/GenderTrainer';
import { PluralTrainer } from './features/vocab/PluralTrainer';
import { WordList } from './features/vocab/WordList';
import { GrammarScreen } from './features/grammar/GrammarScreen';
import { ModuleView } from './features/grammar/ModuleView';
import { ConjugationDrill } from './features/grammar/ConjugationDrill';
import { QuizScreen } from './features/grammar/QuizScreen';
import { CurriculumList, LessonView } from './features/grammar/Curriculum';
import { PhrasesScreen, PhraseCategoryScreen } from './features/phrases/PhrasesScreen';
import { MistakesScreen } from './features/mistakes/MistakesScreen';
import { MoreScreen } from './features/more/MoreScreen';
import { JournalScreen } from './features/more/JournalScreen';
import { GuideScreen } from './features/more/GuideScreen';
import { SettingsScreen } from './features/more/SettingsScreen';
import { ChatScreen } from './features/more/ChatScreen';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'today', label: 'Hari ini', icon: <House /> },
  { id: 'vocab', label: 'Kosakata', icon: <Layers /> },
  { id: 'grammar', label: 'Grammatik', icon: <BookOpenText /> },
  { id: 'phrases', label: 'Frasa', icon: <MessagesSquare /> },
  { id: 'more', label: 'Lainnya', icon: <Ellipsis /> },
];

function renderRoute(r: Route) {
  switch (r.name) {
    case 'srs':
      return <SrsSession deck={r.deck} />;
    case 'gender':
      return <GenderTrainer />;
    case 'plural':
      return <PluralTrainer />;
    case 'wordlist':
      return <WordList />;
    case 'module':
      return <ModuleView id={r.id} />;
    case 'curriculum':
      return <CurriculumList />;
    case 'lesson':
      return <LessonView id={r.id} />;
    case 'quiz':
      return <QuizScreen />;
    case 'conj':
      return <ConjugationDrill />;
    case 'mistakes':
      return <MistakesScreen />;
    case 'journal':
      return <JournalScreen />;
    case 'guide':
      return <GuideScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'chat':
      return <ChatScreen />;
    case 'phraseCat':
      return <PhraseCategoryScreen id={r.id} />;
  }
}

function renderTab(t: Tab) {
  switch (t) {
    case 'today':
      return <TodayScreen />;
    case 'vocab':
      return <VocabScreen />;
    case 'grammar':
      return <GrammarScreen />;
    case 'phrases':
      return <PhrasesScreen />;
    case 'more':
      return <MoreScreen />;
  }
}

/** Terapkan tema (sistem/terang/gelap) ke <html> dan status bar native. */
function useTheme() {
  const pref = useStore((s) => s.settings.theme);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = pref === 'dark' || (pref === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#121212');
      if (isNative()) StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [pref]);
}

/** Tombol Back Android: kembali ke layar sebelumnya, keluar bila di akar. */
function useBackButton() {
  useEffect(() => {
    if (!isNative()) return;
    const h = CapApp.addListener('backButton', () => {
      if (!useNav.getState().back()) CapApp.exitApp();
    });
    return () => {
      h.then((x) => x.remove());
    };
  }, []);
}

function Header() {
  const streak = useStore((s) => streakNow(s));
  const xp = useStore((s) => todayLog(s).xp);
  const goal = useStore((s) => s.settings.dailyXpGoal);
  const tab = useNav((s) => s.tab);
  const stack = useNav((s) => s.stack);
  const compact = stack.length > 0 || tab !== 'today';
  return (
    <header
      className="sticky top-0 z-20 border-b-[5px] border-gold bg-band text-white shadow-[inset_0_-8px_0_var(--red)]"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className={cx('mx-auto flex max-w-[760px] items-center justify-between gap-3 px-4', compact ? 'pb-4 pt-2.5' : 'pb-5 pt-3')}>
        <div className="min-w-0">
          <p className={cx('whitespace-nowrap font-display font-extrabold leading-none', compact ? 'text-lg' : 'text-[24px]')}>Deutsch lernen</p>
          {!compact && <p className="mt-1 text-sm text-white/70">Jeden Tag ein bisschen besser.</p>}
        </div>
        <div className="flex flex-none items-center gap-3 text-sm">
          <span className="flex items-center gap-1" title="Hari beruntun">
            <span className="font-display text-lg font-extrabold text-gold">{streak}</span>🔥
          </span>
          <span className="flex items-center gap-1" title="XP hari ini">
            <span className="font-display text-lg font-extrabold text-gold">{xp}</span>
            <span className="text-white/70">/{goal} XP</span>
          </span>
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  const tab = useNav((s) => s.tab);
  const setTab = useNav((s) => s.setTab);
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      role="tablist"
    >
      <div className="mx-auto grid max-w-[760px] grid-cols-5 px-1 pt-1">
        {TABS.map((t) => {
          const on = t.id === tab;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t.id)}
              className={cx('grid min-h-15 justify-items-center gap-0.5 rounded-xl px-1 py-1.5 text-[11.5px] font-semibold', on ? 'text-ink' : 'text-mute')}
            >
              <span className={cx('grid h-7 w-12 place-items-center rounded-full transition [&>svg]:h-[22px] [&>svg]:w-[22px]', on && 'bg-soft text-red')}>
                {t.icon}
              </span>
              {t.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default function App() {
  const [ready, setReady] = useState(useStore.persist.hasHydrated());
  const tab = useNav((s) => s.tab);
  const stack = useNav((s) => s.stack);
  useTheme();
  useBackButton();

  useEffect(() => {
    const off = useStore.persist.onFinishHydration(() => setReady(true));
    if (useStore.persist.hasHydrated()) setReady(true);
    requestPersistentStorage();
    return off;
  }, []);
  useEffect(() => {
    if (ready && isNative()) SplashScreen.hide().catch(() => {});
  }, [ready]);

  const top = stack[stack.length - 1];

  return (
    <div className="min-h-dvh" style={{ paddingBottom: 'calc(80px + env(safe-area-inset-bottom))' }}>
      <Header />
      <main className="mx-auto max-w-[760px] px-4 pb-6 pt-4">
        {!ready ? <p className="py-20 text-center text-mute">Memuat…</p> : top ? <div key={stack.length}>{renderRoute(top)}</div> : renderTab(tab)}
      </main>
      <StopSpeechFab />
      <BottomNav />
    </div>
  );
}
