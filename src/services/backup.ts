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

/** Di native, unduhan file tidak selalu tersedia: salin ke clipboard sebagai cadangan. */
export async function exportBackup(data: unknown): Promise<'file' | 'clipboard'> {
  const name = `deutsch-backup-${new Date().toISOString().slice(0, 10)}.json`;
  if (Capacitor.isNativePlatform()) {
    await navigator.clipboard.writeText(JSON.stringify(data));
    return 'clipboard';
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
