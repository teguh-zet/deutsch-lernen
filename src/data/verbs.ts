import type { Verb } from './types';

/**
 * Kata kerja inti. Format: infinitif | arti | Perfekt (er …) | contoh (DE) | arti contoh (ID)
 * Kata kerja terpisah (trennbar) ditandai dengan "·" di Infinitif, mis. auf·stehen.
 */
const RAW = `
sein|adalah, berada|ist gewesen|Ich bin heute sehr müde.|Hari ini saya sangat lelah.
haben|punya|hat gehabt|Ich habe einen Bruder.|Saya punya seorang saudara laki-laki.
werden|menjadi|ist geworden|Er wird Arzt.|Dia akan menjadi dokter.
können|bisa|hat gekonnt|Ich kann gut kochen.|Saya bisa memasak dengan baik.
müssen|harus|hat gemusst|Ich muss heute lange arbeiten.|Hari ini saya harus kerja lama.
wollen|mau, ingin|hat gewollt|Ich will in Deutschland arbeiten.|Saya ingin bekerja di Jerman.
sagen|berkata|hat gesagt|Was sagst du?|Kamu bilang apa?
machen|membuat, melakukan|hat gemacht|Was machst du heute?|Apa yang kamu lakukan hari ini?
geben|memberi|hat gegeben|Ich gebe dir das Buch.|Saya memberimu buku itu.
kommen|datang|ist gekommen|Ich komme aus Indonesien.|Saya berasal dari Indonesia.
gehen|pergi, berjalan|ist gegangen|Wir gehen nach Hause.|Kami pulang ke rumah.
wissen|tahu|hat gewusst|Ich weiß es nicht.|Saya tidak tahu.
sehen|melihat|hat gesehen|Siehst du den Bus?|Kamu lihat busnya?
stehen|berdiri|hat gestanden|Das Auto steht vor dem Haus.|Mobilnya ada di depan rumah.
finden|menemukan, menganggap|hat gefunden|Ich finde meinen Schlüssel nicht.|Saya tidak menemukan kunci saya.
bleiben|tetap, tinggal|ist geblieben|Ich bleibe heute zu Hause.|Hari ini saya di rumah saja.
liegen|terletak, berbaring|hat gelegen|Das Handy liegt auf dem Tisch.|HP-nya ada di atas meja.
heißen|bernama|hat geheißen|Wie heißt du?|Siapa namamu?
denken|berpikir|hat gedacht|Ich denke oft an meine Familie.|Saya sering memikirkan keluarga saya.
nehmen|mengambil|hat genommen|Ich nehme den Bus.|Saya naik bus.
glauben|percaya, mengira|hat geglaubt|Ich glaube, das stimmt.|Saya kira itu benar.
sprechen|berbicara|hat gesprochen|Sprechen Sie Englisch?|Apakah Anda berbicara bahasa Inggris?
bringen|membawa|hat gebracht|Ich bringe dir einen Kaffee.|Saya bawakan kamu kopi.
leben|hidup|hat gelebt|Wir leben in Bandung.|Kami tinggal di Bandung.
fahren|berkendara, pergi (dgn kendaraan)|ist gefahren|Ich fahre mit dem Zug.|Saya naik kereta.
fragen|bertanya|hat gefragt|Darf ich etwas fragen?|Boleh saya bertanya sesuatu?
kennen|mengenal|hat gekannt|Kennst du Anna?|Kamu kenal Anna?
spielen|bermain|hat gespielt|Die Kinder spielen im Garten.|Anak-anak bermain di kebun.
arbeiten|bekerja|hat gearbeitet|Ich arbeite als Programmierer.|Saya bekerja sebagai programmer.
brauchen|butuh|hat gebraucht|Ich brauche Hilfe.|Saya butuh bantuan.
lernen|belajar|hat gelernt|Ich lerne jeden Tag Deutsch.|Saya belajar bahasa Jerman setiap hari.
verstehen|paham|hat verstanden|Ich verstehe das nicht.|Saya tidak paham itu.
bekommen|mendapat, menerima|hat bekommen|Ich bekomme viele E-Mails.|Saya menerima banyak email.
beginnen|mulai|hat begonnen|Der Kurs beginnt um neun.|Kursusnya mulai jam sembilan.
erzählen|bercerita|hat erzählt|Erzähl mal von deinem Wochenende!|Ceritakan akhir pekanmu!
versuchen|mencoba|hat versucht|Ich versuche es noch einmal.|Saya coba sekali lagi.
schreiben|menulis|hat geschrieben|Ich schreibe eine E-Mail.|Saya menulis email.
laufen|berjalan, berlari|ist gelaufen|Ich laufe jeden Morgen.|Saya lari setiap pagi.
erklären|menjelaskan|hat erklärt|Können Sie das bitte erklären?|Bisakah Anda menjelaskannya?
essen|makan|hat gegessen|Wir essen um sieben Uhr.|Kami makan jam tujuh.
trinken|minum|hat getrunken|Ich trinke keinen Alkohol.|Saya tidak minum alkohol.
kaufen|membeli|hat gekauft|Ich kaufe Brot und Milch.|Saya membeli roti dan susu.
bezahlen|membayar|hat bezahlt|Kann ich mit Karte bezahlen?|Bisakah saya bayar dengan kartu?
schlafen|tidur|hat geschlafen|Hast du gut geschlafen?|Tidurmu nyenyak?
warten|menunggu|hat gewartet|Ich warte auf den Bus.|Saya menunggu bus.
helfen|menolong|hat geholfen|Kann ich Ihnen helfen?|Bisa saya bantu?
suchen|mencari|hat gesucht|Ich suche eine Wohnung.|Saya mencari apartemen.
öffnen|membuka|hat geöffnet|Öffnen Sie bitte das Fenster.|Tolong buka jendelanya.
schließen|menutup|hat geschlossen|Der Laden schließt um acht.|Tokonya tutup jam delapan.
lesen|membaca|hat gelesen|Ich lese gern Bücher.|Saya suka membaca buku.
hören|mendengar|hat gehört|Ich höre Musik.|Saya mendengarkan musik.
wohnen|tinggal (bertempat)|hat gewohnt|Wo wohnst du?|Kamu tinggal di mana?
vergessen|lupa|hat vergessen|Ich habe das Passwort vergessen.|Saya lupa kata sandinya.
zeigen|menunjukkan|hat gezeigt|Zeig mal dein Foto!|Coba tunjukkan fotomu!
an·fangen|memulai|hat angefangen|Wann fängt der Film an?|Kapan filmnya mulai?
auf·stehen|bangun (dari tidur)|ist aufgestanden|Ich stehe um fünf Uhr auf.|Saya bangun jam lima.
an·rufen|menelepon|hat angerufen|Ich rufe dich morgen an.|Saya meneleponmu besok.
ein·kaufen|berbelanja|hat eingekauft|Wir kaufen am Samstag ein.|Kami belanja hari Sabtu.
mit·kommen|ikut|ist mitgekommen|Kommst du mit?|Kamu ikut?
fern·sehen|menonton TV|hat ferngesehen|Wir sehen abends fern.|Kami menonton TV malam hari.
entwickeln|mengembangkan|hat entwickelt|Ich entwickle eine App.|Saya mengembangkan sebuah aplikasi.
speichern|menyimpan|hat gespeichert|Vergiss nicht zu speichern!|Jangan lupa menyimpan!
löschen|menghapus|hat gelöscht|Ich lösche die Datei.|Saya menghapus file itu.
`;

export const VERBS: Verb[] = RAW.trim()
  .split('\n')
  .map((line) => {
    const [raw, meaning, perfekt, exDe, exId] = line.split('|').map((s) => s.trim());
    const separable = raw.includes('·');
    const word = raw.replace('·', '');
    return {
      id: `v:${word}`,
      word,
      prefix: separable ? raw.split('·')[0] : undefined,
      meaning,
      perfekt,
      example: { de: exDe, id: exId },
    };
  });
