/** Ekspor / impor seluruh data belajar sebagai file JSON (cadangan manual). */
import { Capacitor } from '@capacitor/core';

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Di native: tulis file ke folder cache aplikasi lalu buka lembar "Bagikan" agar kamu sendiri
 * yang memilih tujuannya (mis. Files / flashdisk). Sengaja TIDAK memakai clipboard, karena
 * clipboard bisa tersinkron ke cloud oleh aplikasi keyboard.
 */
export async function exportBackup(data: unknown): Promise<'file' | 'share'> {
  const name = `deutsch-backup-${new Date().toISOString().slice(0, 10)}.json`;
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const res = await Filesystem.writeFile({ path: name, data: JSON.stringify(data), directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: 'Cadangan Deutsch lernen', files: [res.uri] });
    return 'share';
  }
  downloadJson(name, data);
  return 'file';
}

export function readJsonFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      try {
        resolve(JSON.parse(String(r.result)));
      } catch (e) {
        reject(e);
      }
    };
    r.onerror = () => reject(r.error);
    r.readAsText(file);
  });
}
