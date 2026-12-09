import type { Verb } from './types';

/**
 * Kata kerja inti. Format: infinitif | arti | Perfekt (er …) | contoh (DE) | arti contoh (ID)
 * Kata kerja terpisah (trennbar) ditandai dengan "·" di Infinitif, mis. auf·stehen.
 */
const RAW = `
sein|adalah, berada|ist gewesen|Ich bin heute sehr müde.|Hari ini saya sangat lelah.|bin|ich
haben|punya|hat gehabt|Ich habe einen Bruder.|Saya punya seorang saudara laki-laki.|habe|ich
werden|menjadi|ist geworden|Er wird Arzt.|Dia akan menjadi dokter.|wird|er
können|bisa|hat gekonnt|Ich kann gut kochen.|Saya bisa memasak dengan baik.|kann|ich
müssen|harus|hat gemusst|Ich muss heute lange arbeiten.|Hari ini saya harus kerja lama.|muss|ich
wollen|mau, ingin|hat gewollt|Ich will in Deutschland arbeiten.|Saya ingin bekerja di Jerman.|will|ich
sagen|berkata|hat gesagt|Was sagst du?|Kamu bilang apa?|sagst|du
machen|membuat, melakukan|hat gemacht|Was machst du heute?|Apa yang kamu lakukan hari ini?|machst|du
geben|memberi|hat gegeben|Ich gebe dir das Buch.|Saya memberimu buku itu.|gebe|ich
kommen|datang|ist gekommen|Ich komme aus Indonesien.|Saya berasal dari Indonesia.|komme|ich
gehen|pergi, berjalan|ist gegangen|Wir gehen nach Hause.|Kami pulang ke rumah.|gehen|wir
wissen|tahu|hat gewusst|Ich weiß es nicht.|Saya tidak tahu.|weiß|ich
sehen|melihat|hat gesehen|Siehst du den Bus?|Kamu lihat busnya?|Siehst|du
stehen|berdiri|hat gestanden|Das Auto steht vor dem Haus.|Mobilnya ada di depan rumah.|steht|es (das Auto)
finden|menemukan, menganggap|hat gefunden|Ich finde meinen Schlüssel nicht.|Saya tidak menemukan kunci saya.|finde|ich
bleiben|tetap, tinggal|ist geblieben|Ich bleibe heute zu Hause.|Hari ini saya di rumah saja.|bleibe|ich
liegen|terletak, berbaring|hat gelegen|Das Handy liegt auf dem Tisch.|HP-nya ada di atas meja.|liegt|es (das Handy)
heißen|bernama|hat geheißen|Wie heißt du?|Siapa namamu?|heißt|du
denken|berpikir|hat gedacht|Ich denke oft an meine Familie.|Saya sering memikirkan keluarga saya.|denke|ich
nehmen|mengambil|hat genommen|Ich nehme den Bus.|Saya naik bus.|nehme|ich
glauben|percaya, mengira|hat geglaubt|Ich glaube, das stimmt.|Saya kira itu benar.|glaube|ich
sprechen|berbicara|hat gesprochen|Sprechen Sie Englisch?|Apakah Anda berbicara bahasa Inggris?|Sprechen|Sie
bringen|membawa|hat gebracht|Ich bringe dir einen Kaffee.|Saya bawakan kamu kopi.|bringe|ich
leben|hidup|hat gelebt|Wir leben in Bandung.|Kami tinggal di Bandung.|leben|wir
fahren|berkendara, pergi (dgn kendaraan)|ist gefahren|Ich fahre mit dem Zug.|Saya naik kereta.|fahre|ich
fragen|bertanya|hat gefragt|Darf ich etwas fragen?|Boleh saya bertanya sesuatu?|fragen|bentuk dasar, setelah darf
kennen|mengenal|hat gekannt|Kennst du Anna?|Kamu kenal Anna?|Kennst|du
spielen|bermain|hat gespielt|Die Kinder spielen im Garten.|Anak-anak bermain di kebun.|spielen|sie (jamak)
arbeiten|bekerja|hat gearbeitet|Ich arbeite als Programmierer.|Saya bekerja sebagai programmer.|arbeite|ich
brauchen|butuh|hat gebraucht|Ich brauche Hilfe.|Saya butuh bantuan.|brauche|ich
lernen|belajar|hat gelernt|Ich lerne jeden Tag Deutsch.|Saya belajar bahasa Jerman setiap hari.|lerne|ich
verstehen|paham|hat verstanden|Ich verstehe das nicht.|Saya tidak paham itu.|verstehe|ich
bekommen|mendapat, menerima|hat bekommen|Ich bekomme viele E-Mails.|Saya menerima banyak email.|bekomme|ich
beginnen|mulai|hat begonnen|Der Kurs beginnt um neun.|Kursusnya mulai jam sembilan.|beginnt|er (der Kurs)
erzählen|bercerita|hat erzählt|Erzähl mal von deinem Wochenende!|Ceritakan akhir pekanmu!|Erzähl|perintah untuk du
versuchen|mencoba|hat versucht|Ich versuche es noch einmal.|Saya coba sekali lagi.|versuche|ich
schreiben|menulis|hat geschrieben|Ich schreibe eine E-Mail.|Saya menulis email.|schreibe|ich
laufen|berjalan, berlari|ist gelaufen|Ich laufe jeden Morgen.|Saya lari setiap pagi.|laufe|ich
erklären|menjelaskan|hat erklärt|Können Sie das bitte erklären?|Bisakah Anda menjelaskannya?|erklären|bentuk dasar, setelah können
essen|makan|hat gegessen|Wir essen um sieben Uhr.|Kami makan jam tujuh.|essen|wir
trinken|minum|hat getrunken|Ich trinke keinen Alkohol.|Saya tidak minum alkohol.|trinke|ich
kaufen|membeli|hat gekauft|Ich kaufe Brot und Milch.|Saya membeli roti dan susu.|kaufe|ich
bezahlen|membayar|hat bezahlt|Kann ich mit Karte bezahlen?|Bisakah saya bayar dengan kartu?|bezahlen|bentuk dasar, setelah kann
schlafen|tidur|hat geschlafen|Hast du gut geschlafen?|Tidurmu nyenyak?|geschlafen|Partizip II, Perfekt dengan hast
warten|menunggu|hat gewartet|Ich warte auf den Bus.|Saya menunggu bus.|warte|ich
helfen|menolong|hat geholfen|Kann ich Ihnen helfen?|Bisa saya bantu?|helfen|bentuk dasar, setelah kann
suchen|mencari|hat gesucht|Ich suche eine Wohnung.|Saya mencari apartemen.|suche|ich
öffnen|membuka|hat geöffnet|Öffnen Sie bitte das Fenster.|Tolong buka jendelanya.|Öffnen|perintah untuk Sie
schließen|menutup|hat geschlossen|Der Laden schließt um acht.|Tokonya tutup jam delapan.|schließt|er (der Laden)
lesen|membaca|hat gelesen|Ich lese gern Bücher.|Saya suka membaca buku.|lese|ich
hören|mendengar|hat gehört|Ich höre Musik.|Saya mendengarkan musik.|höre|ich
wohnen|tinggal (bertempat)|hat gewohnt|Wo wohnst du?|Kamu tinggal di mana?|wohnst|du
vergessen|lupa|hat vergessen|Ich habe das Passwort vergessen.|Saya lupa kata sandinya.|vergessen|Partizip II, Perfekt dengan habe
zeigen|menunjukkan|hat gezeigt|Zeig mal dein Foto!|Coba tunjukkan fotomu!|Zeig|perintah untuk du
an·fangen|memulai|hat angefangen|Wann fängt der Film an?|Kapan filmnya mulai?|fängt … an|er (der Film), terpisah
auf·stehen|bangun (dari tidur)|ist aufgestanden|Ich stehe um fünf Uhr auf.|Saya bangun jam lima.|stehe … auf|ich, terpisah
an·rufen|menelepon|hat angerufen|Ich rufe dich morgen an.|Saya meneleponmu besok.|rufe … an|ich, terpisah
ein·kaufen|berbelanja|hat eingekauft|Wir kaufen am Samstag ein.|Kami belanja hari Sabtu.|kaufen … ein|wir, terpisah
mit·kommen|ikut|ist mitgekommen|Kommst du mit?|Kamu ikut?|Kommst … mit|du, terpisah
fern·sehen|menonton TV|hat ferngesehen|Wir sehen abends fern.|Kami menonton TV malam hari.|sehen … fern|wir, terpisah
entwickeln|mengembangkan|hat entwickelt|Ich entwickle eine App.|Saya mengembangkan sebuah aplikasi.|entwickle|ich
speichern|menyimpan|hat gespeichert|Vergiss nicht zu speichern!|Jangan lupa menyimpan!|speichern|bentuk dasar, setelah zu
löschen|menghapus|hat gelöscht|Ich lösche die Datei.|Saya menghapus file itu.|lösche|ich
`;

export const VERBS: Verb[] = RAW.trim()
  .split('\n')
  .map((line) => {
    const [raw, meaning, perfekt, exDe, exId, form, formNote] = line.split('|').map((s) => s.trim());
    const separable = raw.includes('·');
    const word = raw.replace('·', '');
    return {
      id: `v:${word}`,
      word,
      prefix: separable ? raw.split('·')[0] : undefined,
      meaning,
      perfekt,
      example: { de: exDe, id: exId },
      form: { words: form.split(' … '), note: formNote },
    };
  });
