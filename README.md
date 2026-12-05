# Deutsch lernen 🇩🇪

Aplikasi pribadi belajar bahasa Jerman: mobile-first, offline, data tersimpan di perangkat.
Dibangun ulang dari prototipe artefak "Deutsch lernen" + catatan *German A1 (Lektion 1–11)*.

**Stack:** Vite + React 19 + TypeScript + Tailwind CSS 4 · zustand + IndexedDB · PWA (vite-plugin-pwa / Workbox) · Capacitor 8 (Android & iOS)

---

## 1. Ringkasan fitur

| Tab | Isi |
|---|---|
| **Hari ini** | Cincin target XP harian, streak 🔥 7 hari, tombol "Sesi 5 menit", aksi cepat (Gender, Bank Kesalahan, Jurnal, Ngobrol), pelajaran berikutnya, **checklist jadwal** dari prototipe (hari kerja / lembur / Sabtu / Minggu), progres level Fondasi → B2 |
| **Kosakata** | **Kartu pintar (SRS)** dengan tombol *Lagi · Sulit · Bagus · Mudah* + pratinjau jeda; dek Campuran / Kata benda / Kata kerja / Frasa; arah DE→ID atau ID→DE. **Gender trainer** der/die/das (biru/merah/hijau) + aturan bantu. **Latihan plural.** **Konjugasi cepat.** **Daftar kata** + pencarian dengan aksen bar |
| **Grammatik** | 8 **modul ringkas** interaktif (Konjugasi, Posisi V2, Kalimat tanya, Kasus Nom/Akk/Dat, Trennbare Verben, Modal, Perfekt, Preposisi) dengan soal pilihan, isian, dan **penyusun kalimat (Satzbau)**. **Kurikulum lengkap** 21 pelajaran dari prototipe (lulus ≥ 80%). **Kuis grammar** 33 soal A1–B2 |
| **Frasa** | 9 situasi (sapaan, sehari-hari, angka & jam, restoran, belanja, transportasi, hotel, kesehatan, kantor) — putar semua, mode tes |
| **Lainnya** | **Bank Kesalahan** (otomatis dari semua latihan; keluar setelah 2× benar berturut-turut), **Jurnal**, **Ngobrol dengan Claude**, **Panduan**, **Pengaturan** (target, suara, tema, cadangan) |

Di semua latihan: tombol 🔊 **normal** dan 🐌 **pelan** (TTS `de-DE`) serta baris tombol **ä ö ü ß**.

## 2. Arsitektur

```
src/
├── App.tsx                 # kerangka: header, navigasi bawah, router layar, tombol Back Android
├── data/                   # KONTEN (tanpa logika UI)
│   ├── nouns.ts            #   158 Nomen: artikel | kata | jamak | arti | topik | contoh
│   ├── verbs.ts            #   63 Verben + Perfekt + contoh
│   ├── phrases.ts          #   frasa situasional per kategori
│   ├── grammar.ts          #   modul grammar ringkas + soal
│   ├── artifact.ts         #   ← titik integrasi konten prototipe
│   └── artifact/*.json     #   materi, latihan, kuis, konjugasi, panduan (hasil ekstraksi)
├── lib/                    # LOGIKA MURNI (mudah dites)
│   ├── srs.ts              #   penjadwal SM-2 + langkah belajar ala Anki
│   ├── text.ts             #   normalisasi jawaban (ä=ae, ß=ss), fillSentence, dll.
│   ├── gender.ts           #   aturan bantu der/die/das
│   ├── progress.ts         #   status pelajaran (aturan 80%)
│   └── date.ts
├── services/               # AKSES PLATFORM
│   ├── storage.ts          #   IndexedDB (idb-keyval) untuk zustand/persist
│   ├── tts.ts              #   Web Speech API di browser, plugin native di Capacitor
│   ├── ai.ts               #   Claude (opsional): ngobrol, koreksi, contoh kalimat
│   ├── backup.ts           #   ekspor/impor JSON
│   └── platform.ts
├── store/
│   ├── useStore.ts         #   SEMUA state tersimpan: kartu SRS, XP, streak, kesalahan, jurnal, pengaturan
│   └── nav.ts              #   tab + tumpukan layar
├── components/             # UI dasar: Button, Card, Ring, SpeakButton, UmlautBar, …
└── features/               # satu folder per fitur
    ├── today/ vocab/ grammar/ phrases/ mistakes/ more/ exercises/
```

**Alur data:** layar → aksi di `useStore` (mis. `gradeCard`, `recordMistake`, `addXp`) → zustand menyimpan otomatis ke IndexedDB → tetap ada saat offline/aplikasi ditutup.
**XP:** kartu baru 4, ulasan 2, jawaban benar 2–3, lulus pelajaran +20, jurnal pertama hari itu 10, centang checklist 5. Streak bertambah bila ada aktivitas apa pun hari itu.

### Mengintegrasikan pembaruan dari artefak

Konten prototipe (materi HTML, 24 latihan, 21 pelajaran, 33 soal kuis, konjugasi, panduan) diekstrak otomatis:

```bash
npm run extract:artifact -- path/ke/artefak.html
```

Skrip `scripts/extract-artifact.mjs` membaca blok `<script id="mat">`, blok data (`N, V, P, K, G, EX, L, PHS`) dan bagian Panduan, lalu menulis ulang `src/data/artifact/*.json`. Tidak ada kode lain yang perlu diubah. Kosakata baru cukup ditambah satu baris di `nouns.ts` / `verbs.ts` / `phrases.ts`; modul grammar baru cukup ditambah satu objek di `grammar.ts`.

Fitur yang di prototipe memakai `claude.use('sample')` (Ngobrol, Koreksi, Contoh kalimat) kini lewat `services/ai.ts` dengan API key milikmu sendiri (Pengaturan → Claude). Tanpa key, aplikasi tetap berfungsi penuh; tombol-tombol itu hanya disembunyikan. Sinkronisasi cloud prototipe diganti **ekspor/impor cadangan** (Pengaturan → Data & cadangan).

---

## 3. Menjalankan di komputer

Prasyarat: **Node.js 22 atau lebih baru**.

```bash
npm install
npm run dev          # buka http://localhost:5173 (juga tampil alamat LAN untuk dicoba di HP)
npm test             # unit test SRS & normalisasi teks
npm run build        # hasil produksi di dist/
npm run preview      # coba hasil build (termasuk service worker/offline)
```

## 4. Memasang di HP

### Opsi A — PWA (paling cepat, Android & iPhone)

PWA butuh **HTTPS**. Cara termudah: unggah folder `dist/` ke hosting statis gratis.

1. `npm run build`
2. Unggah `dist/` ke salah satu: **Netlify Drop** (seret folder `dist` ke app.netlify.com/drop), **Cloudflare Pages**, **Vercel**, atau **GitHub Pages**. (Base path sudah relatif, jadi subfolder pun aman.)
3. Buka URL-nya di HP:
   - **Android (Chrome):** menu ⋮ → **Instal aplikasi** / *Tambahkan ke layar utama*.
   - **iPhone (Safari):** tombol Bagikan → **Tambahkan ke Layar Utama**.
4. Buka sekali saat online; setelah itu aplikasi berjalan **offline**. Pembaruan dipasang otomatis saat online.

### Opsi B — APK Android (Capacitor)

Prasyarat: **Android Studio** (beserta Android SDK & JDK 21 bawaannya).

```bash
npm install
npm run build
npx cap sync android        # salin dist/ + plugin ke proyek android/
npx cap open android        # buka di Android Studio
```

- **Langsung ke HP:** aktifkan *Opsi pengembang → USB debugging* di HP, sambungkan kabel, pilih perangkat di Android Studio, tekan ▶ Run.
- **File APK untuk diinstal manual:** di Android Studio *Build → Build App Bundle(s)/APK(s) → Build APK(s)*, atau via terminal:
  ```bash
  cd android && ./gradlew assembleDebug
  # hasil: android/app/build/outputs/apk/debug/app-debug.apk
  adb install app/build/outputs/apk/debug/app-debug.apk   # atau kirim file APK ke HP lalu buka
  ```
  Di HP izinkan *Instal aplikasi tak dikenal* untuk aplikasi yang membuka APK.
- **Rilis (AAB/APK bertanda tangan):** *Build → Generate Signed App Bundle / APK*, buat keystore sendiri dan simpan baik-baik.
- **Suara Jerman:** pastikan *Pengaturan → Bahasa → Output text-to-speech* memakai Google TTS dengan data **Deutsch** terpasang (tombol "Pasang suara" ada di Pengaturan aplikasi).

Pintasan di laptop:

| Perintah | Fungsi |
|---|---|
| `npm run android` | build + sync + buka Android Studio |
| `npm run android:run` | build + sync + **langsung pasang & jalankan di HP** yang tersambung USB (tanpa membuka Android Studio) |
| `npm run android:apk` | build file APK debug di `android/app/build/outputs/apk/debug/` |

### Opsi B2 — APK otomatis dari GitHub (tanpa Android Studio)

Workflow `.github/workflows/android-apk.yml` membangun APK di GitHub Actions **setiap push ke `main`** (atau manual: tab **Actions → Build APK Android → Run workflow**). Hasilnya diterbitkan ke Release `apk-terbaru`, jadi dari HP cukup buka:

```
https://github.com/teguh-zet/deutsch-lernen/releases/download/apk-terbaru/deutsch-lernen.apk
```

Unduh → buka file → izinkan *Instal aplikasi tak dikenal* → Instal.

**Kunci tanda tangan (lakukan sekali, sebelum memasang APK pertama):** tambahkan dua secret di GitHub → *Settings → Secrets and variables → Actions → New repository secret*:

| Nama secret | Isi |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | isi file keystore dalam base64 (`base64 -w0 deutsch-lernen-release.keystore`) |
| `ANDROID_KEYSTORE_PASSWORD` | kata sandi keystore |

Alias kunci default `deutsch` (ubah lewat secret `ANDROID_KEY_ALIAS` bila berbeda). Dengan kunci tetap, setiap APK baru bisa dipasang **menimpa** versi lama tanpa kehilangan data. Tanpa secret, workflow tetap jalan tetapi memakai kunci debug acak — update berikutnya harus uninstall dulu (data belajar ikut terhapus; ekspor cadangan dulu). Simpan file keystore & kata sandinya di tempat aman dan **jangan commit ke repo**.

### Opsi C — iPhone (Capacitor)

Prasyarat: **Mac + Xcode**.

```bash
npm install && npm run build
npx cap sync ios
npx cap open ios            # buka App.xcworkspace / proyek di Xcode
```

Di Xcode: pilih target **App → Signing & Capabilities → Team** (Apple ID gratis cukup untuk pemakaian pribadi; profil gratis berlaku 7 hari lalu perlu di-Run ulang), sambungkan iPhone, tekan ▶ Run. Di iPhone: *Pengaturan → Umum → VPN & Manajemen Perangkat* → percayai pengembang.

### Ikon & splash

Ikon dibuat oleh `npm run icons` (`scripts/make-icons.mjs`). Untuk memperbarui ikon/splash native dari `resources/`:

```bash
npx @capacitor/assets generate --iconBackgroundColor '#121212' --splashBackgroundColor '#121212'
```

(Hapus `public/manifest.webmanifest` bila alat itu membuatnya — manifest PWA dibuat otomatis oleh vite-plugin-pwa.)

---

## 5. Privasi & data

Prinsip: **semua isian aplikasi (progres, kartu, jurnal, bank kesalahan, pengaturan) hanya ada di perangkat.**

| Lapisan | Perlindungan |
|---|---|
| Penyimpanan | IndexedDB lokal; diminta *persistent* agar tidak dihapus otomatis |
| Jaringan | Tidak ada analitik, pelacak, iklan, CDN, atau font online. **Content-Security-Policy** hanya mengizinkan koneksi ke aplikasi sendiri dan `api.anthropic.com` (opsional) — request ke host lain diblokir browser/WebView |
| Claude (opsional) | Mati bila API key kosong. Bila aktif, hanya teks yang kamu kirim lewat tombol Ngobrol / Koreksi / Contoh yang dikirim ke Anthropic. Key tidak ikut diekspor |
| Suara (TTS) | Hanya mesin suara **di perangkat**; suara online (yang mengirim teks ke server) tidak dipakai |
| Android | `allowBackup=false` + aturan ekstraksi data: data **tidak** ikut cadangan Google Drive maupun transfer antarperangkat. WebView debugging dimatikan |
| Ekspor cadangan | File JSON lewat lembar Bagikan (kamu memilih tujuannya), bukan clipboard |
| Tautan keluar | Dibuka di browser dengan `noreferrer` |

Catatan:
- Pasang paket suara **Deutsch offline** di Google TTS (Android) agar suara tidak memakai layanan online.
- iPhone: data WebView bisa ikut cadangan iCloud perangkat jika iCloud Backup aktif.
- Repo GitHub dan Release APK yang **publik** bisa dilihat siapa saja (berisi kode & materi, **bukan** data belajarmu). Jadikan repo **private** bila tidak ingin materi/nama terlihat.
