import type { Noun } from './types';

/**
 * Kata benda (Nomen) dengan artikel, bentuk jamak, dan contoh kalimat.
 * Format per baris:  artikel | kata | jamak | arti | topik | contoh (DE) | arti contoh (ID)
 * Jamak "-" berarti kata ini (hampir) tidak dipakai dalam bentuk jamak.
 * Tambahkan kata baru cukup dengan menambah satu baris.
 */
const RAW = `
der|Tisch|die Tische|meja|rumah|Der Tisch ist neu.|Mejanya baru.
der|Stuhl|die Stühle|kursi|rumah|Wir brauchen noch einen Stuhl.|Kami masih butuh satu kursi.
der|Mann|die Männer|pria, suami|orang|Der Mann liest die Zeitung.|Pria itu membaca koran.
der|Vater|die Väter|ayah|orang|Mein Vater arbeitet in Jakarta.|Ayah saya bekerja di Jakarta.
der|Bruder|die Brüder|saudara laki-laki|orang|Hast du einen Bruder?|Kamu punya saudara laki-laki?
der|Sohn|die Söhne|anak laki-laki|orang|Ihr Sohn ist fünf Jahre alt.|Anak laki-lakinya berumur lima tahun.
der|Tag|die Tage|hari|waktu|Der Tag war lang.|Harinya panjang.
der|Monat|die Monate|bulan|waktu|Ich lerne seit einem Monat Deutsch.|Saya belajar bahasa Jerman sejak sebulan lalu.
der|Montag|die Montage|Senin|waktu|Am Montag habe ich eine Besprechung.|Hari Senin saya ada rapat.
der|Januar|die Januare|Januari|waktu|Im Januar ist es in Deutschland kalt.|Di bulan Januari, Jerman dingin.
der|Morgen|die Morgen|pagi|waktu|Am Morgen trinke ich Kaffee.|Pagi hari saya minum kopi.
der|Abend|die Abende|malam (sore-malam)|waktu|Am Abend lerne ich Deutsch.|Malam hari saya belajar bahasa Jerman.
der|Schlüssel|die Schlüssel|kunci|rumah|Wo ist mein Schlüssel?|Di mana kunci saya?
der|Schrank|die Schränke|lemari|rumah|Die Kleidung ist im Schrank.|Pakaiannya ada di lemari.
der|Laptop|die Laptops|laptop|kerja|Mein Laptop ist zu langsam.|Laptop saya terlalu lambat.
der|Computer|die Computer|komputer|kerja|Der Computer startet nicht.|Komputernya tidak mau menyala.
der|Stift|die Stifte|pena|rumah|Hast du einen Stift?|Kamu punya pena?
der|Kaffee|die Kaffees|kopi|makanan|Ich hätte gern einen Kaffee.|Saya mau pesan kopi.
der|Tee|die Tees|teh|makanan|Der Tee ist heiß.|Tehnya panas.
der|Saft|die Säfte|jus|makanan|Ich trinke einen Apfelsaft.|Saya minum jus apel.
der|Reis|-|nasi, beras|makanan|Wir essen jeden Tag Reis.|Kami makan nasi setiap hari.
der|Fisch|die Fische|ikan|makanan|Der Fisch ist sehr frisch.|Ikannya sangat segar.
der|Apfel|die Äpfel|apel|makanan|Ich esse einen Apfel.|Saya makan sebuah apel.
der|Käse|die Käse|keju|makanan|Der Käse kommt aus Holland.|Kejunya dari Belanda.
der|Zucker|-|gula|makanan|Kaffee ohne Zucker, bitte.|Kopi tanpa gula, ya.
der|Salat|die Salate|salad, selada|makanan|Ich nehme den Salat.|Saya pesan saladnya.
der|Kuchen|die Kuchen|kue|makanan|Meine Mutter backt einen Kuchen.|Ibu saya memanggang kue.
der|Bahnhof|die Bahnhöfe|stasiun|kota|Wie komme ich zum Bahnhof?|Bagaimana cara ke stasiun?
der|Flughafen|die Flughäfen|bandara|perjalanan|Der Flughafen ist weit weg.|Bandaranya jauh.
der|Zug|die Züge|kereta|perjalanan|Der Zug hat Verspätung.|Keretanya terlambat.
der|Bus|die Busse|bus|kota|Ich fahre mit dem Bus zur Arbeit.|Saya naik bus ke tempat kerja.
der|Supermarkt|die Supermärkte|supermarket|kota|Der Supermarkt ist bis 22 Uhr offen.|Supermarketnya buka sampai jam 22.
der|Beruf|die Berufe|profesi|kerja|Was sind Sie von Beruf?|Apa profesi Anda?
der|Termin|die Termine|janji, jadwal|kerja|Ich habe morgen einen Termin.|Besok saya ada janji.
der|Chef|die Chefs|atasan|kerja|Der Chef ist heute nicht da.|Atasan hari ini tidak ada.
der|Kollege|die Kollegen|rekan kerja (lk)|kerja|Mein Kollege hilft mir.|Rekan kerja saya membantu saya.
der|Lehrer|die Lehrer|guru (lk)|orang|Der Lehrer erklärt die Grammatik.|Guru menjelaskan tata bahasanya.
der|Arzt|die Ärzte|dokter (lk)|kesehatan|Ich muss zum Arzt.|Saya harus ke dokter.
der|Fehler|die Fehler|kesalahan, error|kerja|Der Fehler ist im Code.|Kesalahannya ada di kode.
der|Lebenslauf|die Lebensläufe|CV, riwayat hidup|kerja|Ich schicke Ihnen meinen Lebenslauf.|Saya kirimkan CV saya kepada Anda.
der|Freund|die Freunde|teman (lk), pacar|orang|Mein Freund kommt aus Berlin.|Teman saya berasal dari Berlin.
der|Nachbar|die Nachbarn|tetangga (lk)|orang|Unser Nachbar ist sehr nett.|Tetangga kami sangat ramah.
der|Mensch|die Menschen|manusia|orang|Viele Menschen lernen Deutsch.|Banyak orang belajar bahasa Jerman.
der|Boden|die Böden|lantai, tanah|rumah|Das Buch liegt auf dem Boden.|Bukunya ada di lantai.
der|Garten|die Gärten|kebun, taman|rumah|Die Kinder spielen im Garten.|Anak-anak bermain di kebun.
der|Balkon|die Balkone|balkon|rumah|Die Wohnung hat einen Balkon.|Apartemennya punya balkon.
der|Winter|die Winter|musim dingin|waktu|Im Winter schneit es oft.|Di musim dingin sering turun salju.
der|Sommer|die Sommer|musim panas|waktu|Im Sommer fahren wir an die See.|Di musim panas kami pergi ke laut.
der|Urlaub|die Urlaube|liburan, cuti|perjalanan|Ich mache im August Urlaub.|Saya berlibur di bulan Agustus.
der|Koffer|die Koffer|koper|perjalanan|Mein Koffer ist zu schwer.|Koper saya terlalu berat.
der|Pass|die Pässe|paspor|perjalanan|Ihren Pass, bitte.|Paspor Anda, silakan.
der|Kopf|die Köpfe|kepala|kesehatan|Mein Kopf tut weh.|Kepala saya sakit.
der|Hund|die Hunde|anjing|umum|Der Hund schläft.|Anjingnya tidur.
der|Brief|die Briefe|surat|umum|Ich schreibe einen Brief.|Saya menulis surat.
die|Frau|die Frauen|wanita, istri|orang|Die Frau spricht drei Sprachen.|Wanita itu berbicara tiga bahasa.
die|Mutter|die Mütter|ibu|orang|Meine Mutter kocht sehr gut.|Ibu saya masak dengan sangat enak.
die|Schwester|die Schwestern|saudara perempuan|orang|Meine Schwester wohnt in Bandung.|Saudara perempuan saya tinggal di Bandung.
die|Tochter|die Töchter|anak perempuan|orang|Ihre Tochter geht zur Schule.|Anak perempuannya bersekolah.
die|Familie|die Familien|keluarga|orang|Meine Familie ist groß.|Keluarga saya besar.
die|Kollegin|die Kolleginnen|rekan kerja (pr)|kerja|Die Kollegin kommt aus Wien.|Rekan kerja itu berasal dari Wina.
die|Lehrerin|die Lehrerinnen|guru (pr)|orang|Die Lehrerin ist sehr geduldig.|Bu guru sangat sabar.
die|Woche|die Wochen|minggu (7 hari)|waktu|Nächste Woche habe ich Urlaub.|Minggu depan saya libur.
die|Stunde|die Stunden|jam (durasi)|waktu|Ich lerne eine Stunde pro Tag.|Saya belajar satu jam per hari.
die|Minute|die Minuten|menit|waktu|Warte bitte fünf Minuten!|Tolong tunggu lima menit!
die|Uhr|die Uhren|jam, pukul|waktu|Wie viel Uhr ist es?|Jam berapa sekarang?
die|Nacht|die Nächte|malam (larut)|waktu|Gute Nacht!|Selamat tidur!
die|Wohnung|die Wohnungen|apartemen|rumah|Die Wohnung hat drei Zimmer.|Apartemen itu punya tiga kamar.
die|Küche|die Küchen|dapur|rumah|Ich koche in der Küche.|Saya memasak di dapur.
die|Tür|die Türen|pintu|rumah|Mach bitte die Tür zu!|Tolong tutup pintunya!
die|Lampe|die Lampen|lampu|rumah|Die Lampe ist kaputt.|Lampunya rusak.
die|Tasche|die Taschen|tas|rumah|Meine Tasche ist schwarz.|Tas saya hitam.
die|Miete|die Mieten|sewa|rumah|Die Miete ist sehr hoch.|Sewanya sangat mahal.
die|Kleidung|-|pakaian|umum|Ich kaufe neue Kleidung.|Saya membeli pakaian baru.
die|Milch|-|susu|makanan|Die Milch ist im Kühlschrank.|Susunya ada di kulkas.
die|Banane|die Bananen|pisang|makanan|Die Bananen sind gelb.|Pisangnya kuning.
die|Suppe|die Suppen|sup|makanan|Die Suppe ist sehr lecker.|Supnya sangat enak.
die|Kartoffel|die Kartoffeln|kentang|makanan|Ich kaufe ein Kilo Kartoffeln.|Saya membeli satu kilo kentang.
die|Flasche|die Flaschen|botol|makanan|Eine Flasche Wasser, bitte.|Sebotol air, ya.
die|Rechnung|die Rechnungen|tagihan|makanan|Die Rechnung, bitte!|Minta tagihannya!
die|Stadt|die Städte|kota|kota|Bandung ist eine schöne Stadt.|Bandung adalah kota yang indah.
die|Straße|die Straßen|jalan|kota|Die Straße ist sehr laut.|Jalannya sangat bising.
die|Haltestelle|die Haltestellen|halte|kota|Die Haltestelle ist da vorne.|Haltenya ada di depan sana.
die|U-Bahn|die U-Bahnen|kereta bawah tanah|kota|Nehmen Sie die U-Bahn!|Naiklah kereta bawah tanah!
die|Ampel|die Ampeln|lampu lalu lintas|kota|An der Ampel gehen Sie links.|Di lampu merah, belok kiri.
die|Fahrkarte|die Fahrkarten|tiket|perjalanan|Ich brauche eine Fahrkarte nach Berlin.|Saya butuh tiket ke Berlin.
die|Apotheke|die Apotheken|apotek|kesehatan|Die Apotheke ist um die Ecke.|Apoteknya di tikungan.
die|Tablette|die Tabletten|tablet, pil|kesehatan|Nehmen Sie zwei Tabletten pro Tag.|Minum dua tablet per hari.
die|Hand|die Hände|tangan|kesehatan|Wasch dir die Hände!|Cuci tanganmu!
die|Bank|die Banken|bank|kota|Die Bank ist heute geschlossen.|Banknya hari ini tutup.
die|Polizei|-|polisi|kota|Rufen Sie die Polizei!|Panggil polisi!
die|Arbeit|die Arbeiten|pekerjaan|kerja|Die Arbeit macht mir Spaß.|Saya senang dengan pekerjaan ini.
die|Firma|die Firmen|perusahaan|kerja|Die Firma hat 50 Mitarbeiter.|Perusahaan itu punya 50 karyawan.
die|Besprechung|die Besprechungen|rapat|kerja|Die Besprechung beginnt um zehn.|Rapatnya mulai jam sepuluh.
die|Aufgabe|die Aufgaben|tugas|kerja|Das ist eine schwierige Aufgabe.|Itu tugas yang sulit.
die|Erfahrung|die Erfahrungen|pengalaman|kerja|Ich habe fünf Jahre Erfahrung.|Saya punya pengalaman lima tahun.
die|Bewerbung|die Bewerbungen|lamaran kerja|kerja|Ich schreibe eine Bewerbung.|Saya menulis lamaran kerja.
die|Stelle|die Stellen|posisi, lowongan|kerja|Die Stelle ist noch frei.|Posisinya masih kosong.
die|Datenbank|die Datenbanken|basis data|kerja|Die Datenbank ist zu groß.|Basis datanya terlalu besar.
die|Schnittstelle|die Schnittstellen|antarmuka, API|kerja|Die Schnittstelle funktioniert nicht.|Antarmukanya tidak berfungsi.
die|Nachricht|die Nachrichten|pesan, berita|kerja|Ich habe deine Nachricht bekommen.|Saya sudah menerima pesanmu.
die|Anwendung|die Anwendungen|aplikasi|kerja|Die Anwendung läuft auf dem Handy.|Aplikasinya berjalan di HP.
die|Sicherheit|-|keamanan|kerja|Sicherheit ist sehr wichtig.|Keamanan sangat penting.
die|Zeitung|die Zeitungen|koran|umum|Ich lese die Zeitung online.|Saya membaca koran secara online.
die|Freiheit|die Freiheiten|kebebasan|umum|Freiheit ist wichtig.|Kebebasan itu penting.
die|Information|die Informationen|informasi|umum|Danke für die Information!|Terima kasih atas informasinya!
die|Universität|die Universitäten|universitas|umum|Sie studiert an der Universität.|Dia kuliah di universitas.
die|Sprache|die Sprachen|bahasa|umum|Deutsch ist eine schöne Sprache.|Bahasa Jerman adalah bahasa yang indah.
die|Frage|die Fragen|pertanyaan|umum|Ich habe eine Frage.|Saya punya pertanyaan.
die|Antwort|die Antworten|jawaban|umum|Die Antwort ist richtig.|Jawabannya benar.
die|Wand|die Wände|dinding|rumah|Das Bild hängt an der Wand.|Gambarnya tergantung di dinding.
die|Moschee|die Moscheen|masjid|kota|Die Moschee ist neben der Schule.|Masjidnya di sebelah sekolah.
das|Kind|die Kinder|anak|orang|Das Kind spielt im Park.|Anak itu bermain di taman.
das|Baby|die Babys|bayi|orang|Das Baby schläft.|Bayinya tidur.
das|Mädchen|die Mädchen|anak perempuan, gadis|orang|Das Mädchen heißt Lina.|Gadis itu bernama Lina.
das|Haus|die Häuser|rumah|rumah|Das Haus ist sehr alt.|Rumahnya sangat tua.
das|Zimmer|die Zimmer|kamar|rumah|Mein Zimmer ist klein.|Kamar saya kecil.
das|Bad|die Bäder|kamar mandi|rumah|Das Bad ist links.|Kamar mandinya di sebelah kiri.
das|Bett|die Betten|kasur, tempat tidur|rumah|Ich gehe um zehn ins Bett.|Saya tidur jam sepuluh.
das|Fenster|die Fenster|jendela|rumah|Das Fenster ist offen.|Jendelanya terbuka.
das|Sofa|die Sofas|sofa|rumah|Das Sofa ist bequem.|Sofanya nyaman.
das|Handy|die Handys|HP|umum|Mein Handy ist leer.|Baterai HP saya habis.
das|Geld|-|uang|umum|Ich habe kein Geld dabei.|Saya tidak bawa uang.
das|Buch|die Bücher|buku|umum|Das Buch ist spannend.|Bukunya seru.
das|Licht|die Lichter|cahaya, lampu|rumah|Mach bitte das Licht aus!|Tolong matikan lampunya!
das|Glas|die Gläser|gelas|makanan|Ein Glas Wasser, bitte.|Segelas air, ya.
das|Essen|die Essen|makanan|makanan|Das Essen ist fertig.|Makanannya sudah siap.
das|Wasser|-|air|makanan|Ich trinke viel Wasser.|Saya minum banyak air.
das|Brot|die Brote|roti|makanan|Das Brot ist frisch.|Rotinya segar.
das|Brötchen|die Brötchen|roti kecil|makanan|Ich kaufe vier Brötchen.|Saya membeli empat roti kecil.
das|Fleisch|-|daging|makanan|Ich esse kein Schweinefleisch.|Saya tidak makan daging babi.
das|Hähnchen|die Hähnchen|ayam (masakan)|makanan|Ich nehme das Hähnchen mit Reis.|Saya pesan ayam dengan nasi.
das|Ei|die Eier|telur|makanan|Zum Frühstück esse ich ein Ei.|Untuk sarapan saya makan telur.
das|Gemüse|-|sayur|makanan|Gemüse ist gesund.|Sayur itu sehat.
das|Obst|-|buah-buahan|makanan|Ich esse jeden Tag Obst.|Saya makan buah setiap hari.
das|Salz|-|garam|makanan|Kannst du mir das Salz geben?|Bisa ambilkan garamnya?
das|Frühstück|die Frühstücke|sarapan|makanan|Das Frühstück ist um sieben.|Sarapannya jam tujuh.
das|Dorf|die Dörfer|desa|kota|Meine Eltern wohnen in einem Dorf.|Orang tua saya tinggal di desa.
das|Auto|die Autos|mobil|kota|Das Auto ist neu.|Mobilnya baru.
das|Fahrrad|die Fahrräder|sepeda|kota|Ich fahre mit dem Fahrrad.|Saya naik sepeda.
das|Geschäft|die Geschäfte|toko|kota|Das Geschäft öffnet um neun.|Tokonya buka jam sembilan.
das|Restaurant|die Restaurants|restoran|makanan|Das Restaurant ist voll.|Restorannya penuh.
das|Hotel|die Hotels|hotel|perjalanan|Das Hotel ist in der Nähe vom Bahnhof.|Hotelnya dekat stasiun.
das|Krankenhaus|die Krankenhäuser|rumah sakit|kesehatan|Er liegt im Krankenhaus.|Dia dirawat di rumah sakit.
das|Auge|die Augen|mata|kesehatan|Meine Augen sind müde.|Mata saya lelah.
das|Büro|die Büros|kantor|kerja|Ich bin um acht im Büro.|Saya di kantor jam delapan.
das|Projekt|die Projekte|proyek|kerja|Das Projekt ist fast fertig.|Proyeknya hampir selesai.
das|Gehalt|die Gehälter|gaji|kerja|Das Gehalt kommt am Monatsende.|Gajinya datang di akhir bulan.
das|Netzwerk|die Netzwerke|jaringan|kerja|Das Netzwerk ist langsam.|Jaringannya lambat.
das|Konto|die Konten|rekening, akun|kerja|Ich eröffne ein Konto.|Saya membuka rekening.
das|Studium|die Studien|kuliah, studi|umum|Das Studium dauert drei Jahre.|Kuliahnya berlangsung tiga tahun.
das|Dokument|die Dokumente|dokumen|kerja|Bitte speichern Sie das Dokument.|Tolong simpan dokumennya.
das|Museum|die Museen|museum|perjalanan|Das Museum ist am Montag geschlossen.|Museumnya tutup hari Senin.
das|Thema|die Themen|tema, topik|umum|Das Thema ist interessant.|Topiknya menarik.
das|Jahr|die Jahre|tahun|waktu|Ich bin 30 Jahre alt.|Saya berumur 30 tahun.
das|Wochenende|die Wochenenden|akhir pekan|waktu|Schönes Wochenende!|Selamat berakhir pekan!
das|Problem|die Probleme|masalah|umum|Kein Problem!|Tidak masalah!
das|Land|die Länder|negara, desa|umum|Deutschland ist ein schönes Land.|Jerman adalah negara yang indah.
das|Wetter|-|cuaca|umum|Wie ist das Wetter heute?|Bagaimana cuaca hari ini?
`;

export const NOUNS: Noun[] = RAW.trim()
  .split('\n')
  .map((line) => {
    const [article, word, plural, meaning, topic, exDe, exId] = line.split('|').map((s) => s.trim());
    return {
      id: `n:${word}`,
      article: article as Noun['article'],
      word,
      plural: plural === '-' ? null : plural,
      meaning,
      topic,
      example: { de: exDe, id: exId },
    };
  });

export const NOUN_TOPICS: { id: string; label: string }[] = [
  { id: 'orang', label: 'Orang & keluarga' },
  { id: 'waktu', label: 'Waktu' },
  { id: 'rumah', label: 'Rumah' },
  { id: 'makanan', label: 'Makanan' },
  { id: 'kota', label: 'Kota' },
  { id: 'perjalanan', label: 'Perjalanan' },
  { id: 'kesehatan', label: 'Kesehatan' },
  { id: 'kerja', label: 'Kerja & IT' },
  { id: 'umum', label: 'Umum' },
];
