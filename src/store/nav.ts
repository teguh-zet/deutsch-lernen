/** Navigasi sederhana: tab bawah + tumpukan layar (mendukung tombol Back Android). */
import { create } from 'zustand';

export type Tab = 'today' | 'vocab' | 'grammar' | 'phrases' | 'more';

export type Route =
  | { name: 'srs'; deck?: 'all' | 'noun' | 'verb' | 'phrase' }
  | { name: 'gender' }
  | { name: 'plural' }
  | { name: 'wordlist' }
  | { name: 'module'; id: string }
  | { name: 'curriculum' }
  | { name: 'lesson'; id: string }
  | { name: 'quiz' }
  | { name: 'conj' }
  | { name: 'mistakes' }
  | { name: 'journal' }
  | { name: 'guide' }
  | { name: 'settings' }
  | { name: 'chat' }
  | { name: 'phraseCat'; id: string };

interface Nav {
  tab: Tab;
  stack: Route[];
  setTab: (t: Tab) => void;
  push: (r: Route) => void;
  /** kembali satu layar; false bila sudah di akar tab */
  back: () => boolean;
  /** ganti tab lalu buka layar (mis. dari kartu "Hari ini") */
  open: (t: Tab, r?: Route) => void;
}

export const useNav = create<Nav>((set, get) => ({
  tab: 'today',
  stack: [],
  setTab: (tab) => {
    set({ tab, stack: [] });
    window.scrollTo(0, 0);
  },
  push: (r) => {
    set((s) => ({ stack: [...s.stack, r] }));
    window.scrollTo(0, 0);
  },
  back: () => {
    const { stack, tab } = get();
    if (stack.length) {
      set({ stack: stack.slice(0, -1) });
      return true;
    }
    if (tab !== 'today') {
      set({ tab: 'today' });
      return true;
    }
    return false;
  },
  open: (tab, r) => {
    set({ tab, stack: r ? [r] : [] });
    window.scrollTo(0, 0);
  },
}));
