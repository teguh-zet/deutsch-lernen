import type { Phrase, PhraseCategory } from './types';

/**
 * Frasa situasional (Alltag & Reise). Format per baris: Jerman | Indonesia (natural) | catatan opsional
 * Kategori ditandai dengan baris "# id | Judul | deskripsi".
 */
const RAW = `
# sapaan | Sapaan & perkenalan | Kalimat pembuka yang dipakai setiap hari
Hallo! / Guten Tag!|Halo! / Selamat siang!|Guten Tag cocok untuk situasi formal, kapan saja di siang hari.
Guten Morgen!|Selamat pagi!
Guten Abend!|Selamat malam!
Wie geht's?|Apa kabar?|Informal. Formal: Wie geht es Ihnen?
Gut, danke. Und dir?|Baik, terima kasih. Kamu?
Ich heiße Teguh. Und Sie?|Nama saya Teguh. Kalau Anda?
Ich komme aus Indonesien.|Saya berasal dari Indonesia.
Ich wohne in Bandung.|Saya tinggal di Bandung.
Ich bin Programmierer von Beruf.|Saya bekerja sebagai programmer.
Freut mich!|Senang berkenalan!
Tschüss! Bis morgen!|Dah! Sampai besok!
Auf Wiedersehen!|Sampai jumpa!|Formal.
Schönes Wochenende!|Selamat berakhir pekan!

# alltag | Percakapan sehari-hari | Ungkapan pendek yang sering muncul
Wie bitte?|Maaf, apa?|Saat tidak mendengar dengan jelas.
Ich verstehe nicht.|Saya tidak paham.
Langsamer, bitte.|Tolong lebih pelan.
Können Sie das bitte wiederholen?|Bisa tolong diulang?
Was bedeutet das?|Apa artinya itu?
Wie sagt man das auf Deutsch?|Apa bahasa Jermannya?
Ich spreche ein bisschen Deutsch.|Saya bisa sedikit bahasa Jerman.
Kein Problem.|Tidak masalah.
Alles klar.|Oke, beres.
Keine Ahnung.|Tidak tahu.
Macht nichts.|Tidak apa-apa.
Gern geschehen.|Sama-sama.
Das stimmt.|Itu benar.
Ich bin mir nicht sicher.|Saya tidak yakin.
Entschuldigung!|Permisi! / Maaf!
Viel Glück!|Semoga beruntung!
Gute Besserung!|Semoga cepat sembuh!
Herzlichen Glückwunsch!|Selamat!
Guten Appetit!|Selamat makan!

# zahlen | Angka, jam & tanggal | Bertanya dan menyebut waktu
Wie spät ist es?|Jam berapa sekarang?
Es ist halb acht.|Sekarang jam setengah delapan (07.30).|halb acht = setengah menuju jam delapan.
Es ist Viertel nach drei.|Sekarang jam tiga lewat seperempat (15.15).
Es ist Viertel vor neun.|Sekarang jam sembilan kurang seperempat (08.45).
Um wie viel Uhr beginnt der Kurs?|Kursusnya mulai jam berapa?
Der Kurs beginnt um neun Uhr.|Kursusnya mulai jam sembilan.
Welcher Tag ist heute?|Hari ini hari apa?
Heute ist Montag.|Hari ini hari Senin.
Der Wievielte ist heute?|Hari ini tanggal berapa?
Heute ist der dritte Mai.|Hari ini tanggal tiga Mei.
Meine Telefonnummer ist null acht eins zwei …|Nomor telepon saya nol delapan satu dua …
Ich bin dreißig Jahre alt.|Saya berumur tiga puluh tahun.

# restoran | Di kafe & restoran | Memesan, bertanya, membayar
Einen Tisch für zwei, bitte.|Meja untuk dua orang, ya.
Die Speisekarte, bitte.|Minta menunya.
Ich hätte gern einen Kaffee.|Saya mau pesan kopi.
Ich nehme das Hähnchen mit Reis.|Saya pesan ayam dengan nasi.
Ist das mit Schweinefleisch?|Apakah ini pakai daging babi?
Ich esse kein Schweinefleisch.|Saya tidak makan daging babi.
Ohne Alkohol, bitte.|Tanpa alkohol, ya.
Nicht zu scharf, bitte.|Jangan terlalu pedas, ya.
Das schmeckt sehr gut!|Ini enak sekali!
Die Rechnung, bitte.|Minta tagihannya.
Zusammen oder getrennt?|Bayar bersama atau sendiri-sendiri?|Pertanyaan pelayan saat membayar.
Stimmt so.|Kembaliannya ambil saja.

# belanja | Belanja | Di toko dan supermarket
Wie viel kostet das?|Ini harganya berapa?
Das ist zu teuer.|Ini terlalu mahal.
Haben Sie das auch in Größe M?|Ada juga ukuran M?
Ich schaue nur, danke.|Saya cuma lihat-lihat, terima kasih.
Kann ich mit Karte bezahlen?|Bisa bayar pakai kartu?
Brauchen Sie eine Tüte?|Perlu kantong plastik?
Wo finde ich die Milch?|Di mana saya bisa menemukan susu?
Ich hätte gern ein Kilo Äpfel.|Saya mau satu kilo apel.

# reise | Transportasi & arah | Kereta, bus, dan menanyakan jalan
Entschuldigung, wo ist der Bahnhof?|Permisi, stasiunnya di mana?
Wie komme ich zum Flughafen?|Bagaimana cara ke bandara?
Gehen Sie geradeaus und dann links.|Jalan lurus lalu belok kiri.
Ist das weit von hier?|Apakah itu jauh dari sini?
Eine Fahrkarte nach München, bitte.|Satu tiket ke München, ya.
Einfach oder hin und zurück?|Sekali jalan atau pulang-pergi?
Von welchem Gleis fährt der Zug?|Keretanya berangkat dari peron berapa?
Muss ich umsteigen?|Apakah saya harus ganti kereta?
Der Zug hat zehn Minuten Verspätung.|Keretanya terlambat sepuluh menit.
Ist dieser Platz frei?|Apakah kursi ini kosong?

# hotel | Hotel & penginapan | Check-in dan kebutuhan selama menginap
Ich habe ein Zimmer reserviert.|Saya sudah memesan kamar.
Auf den Namen Teguh.|Atas nama Teguh.
Ist das Frühstück inklusive?|Apakah sudah termasuk sarapan?
Wie ist das WLAN-Passwort?|Apa kata sandi WiFi-nya?
Um wie viel Uhr ist der Check-out?|Check-out jam berapa?
Die Heizung funktioniert nicht.|Pemanasnya tidak berfungsi.
Gibt es hier in der Nähe eine Moschee?|Apakah ada masjid di dekat sini?

# kesehatan | Kesehatan & darurat | Di dokter, apotek, dan keadaan darurat
Ich brauche einen Arzt.|Saya butuh dokter.
Mir ist schlecht.|Saya merasa mual / tidak enak badan.
Ich habe Kopfschmerzen.|Saya sakit kepala.
Ich habe Fieber.|Saya demam.
Ich bin allergisch gegen Nüsse.|Saya alergi kacang.
Haben Sie etwas gegen Husten?|Ada obat batuk?
Hilfe!|Tolong!
Rufen Sie bitte einen Krankenwagen!|Tolong panggil ambulans!|Nomor darurat di Jerman: 112.
Ich habe meinen Pass verloren.|Paspor saya hilang.

# kerja | Kantor & kerja | Rapat, email, dan wawancara
Ich habe um zehn eine Besprechung.|Saya ada rapat jam sepuluh.
Können wir den Termin verschieben?|Bisakah kita jadwalkan ulang janjinya?
Ich schicke Ihnen die Datei per E-Mail.|Saya kirimkan filenya lewat email.
Der Server ist gerade nicht erreichbar.|Servernya sedang tidak bisa diakses.
Ich kümmere mich darum.|Saya akan mengurusnya.
Ich arbeite heute im Homeoffice.|Hari ini saya kerja dari rumah.
Ich habe fünf Jahre Erfahrung in der Softwareentwicklung.|Saya punya pengalaman lima tahun di pengembangan perangkat lunak.
Sehr geehrte Damen und Herren,|Dengan hormat,|Pembuka email/surat formal.
Mit freundlichen Grüßen|Hormat saya|Penutup email/surat formal.
`;

function parse(): PhraseCategory[] {
  const cats: PhraseCategory[] = [];
  for (const raw of RAW.trim().split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) {
      const [id, title, description] = line.slice(1).split('|').map((s) => s.trim());
      cats.push({ id, title, description, phrases: [] });
      continue;
    }
    const [de, id, note] = line.split('|').map((s) => s.trim());
    const cat = cats[cats.length - 1];
    const phrase: Phrase = { id: `p:${de}`, de, meaning: id, note: note || undefined, category: cat.id };
    cat.phrases.push(phrase);
  }
  return cats;
}

export const PHRASE_CATEGORIES = parse();
export const PHRASES: Phrase[] = PHRASE_CATEGORIES.flatMap((c) => c.phrases);
