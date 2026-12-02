/**
 * Penyimpanan lokal berbasis IndexedDB (via idb-keyval) untuk zustand/persist.
 * Data tetap ada saat offline dan di dalam WebView Capacitor.
 */
import { createStore, del, get, set } from 'idb-keyval';
import type { StateStorage } from 'zustand/middleware';

const db = createStore('deutsch-lernen', 'state');

export const idbStorage: StateStorage = {
  getItem: async (name) => (await get<string>(name, db)) ?? null,
  setItem: async (name, value) => {
    await set(name, value, db);
  },
  removeItem: async (name) => {
    await del(name, db);
  },
};

/** Minta browser agar data tidak dihapus otomatis saat ruang penyimpanan menipis. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      return await navigator.storage.persist();
    }
    return true;
  } catch {
    return false;
  }
}
