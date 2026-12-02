#!/usr/bin/env node
/**
 * Ekstrak konten dari prototipe artefak HTML ("Deutsch lernen") ke file JSON
 * yang dipakai aplikasi. Jalankan ulang kapan pun artefaknya diperbarui:
 *
 *   npm run extract:artifact -- path/ke/artefak.html
 *
 * Hasil: src/data/artifact/{materials,lessons,exercises,quiz,conjugations,vocab,guide}.json
 */
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
if (!src) {
  console.error('Pemakaian: npm run extract:artifact -- path/ke/artefak.html');
  process.exit(1);
}
const html = fs.readFileSync(src, 'utf8');
const out = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../src/data/artifact');
fs.mkdirSync(out, { recursive: true });
const write = (name, data) => {
  fs.writeFileSync(path.join(out, name), JSON.stringify(data, null, 1) + '\n');
  console.log('✓', name);
};

// 1. Materi pelajaran (HTML per subjudul)
const matMatch = html.match(/<script type="application\/json" id="mat">([\s\S]*?)<\/script>/);
if (!matMatch) throw new Error('Blok <script id="mat"> tidak ditemukan');
write('materials.json', JSON.parse(matMatch[1]));

// 2. Data: kosakata, konjugasi, kuis, latihan, pelajaran, fase
const a = html.indexOf('/* ---------- data ---------- */');
const b = html.indexOf('/* ---------- state ---------- */');
if (a < 0 || b < 0) throw new Error('Penanda blok data tidak ditemukan');
const code = html.slice(a, b);
// Kode data artefak adalah literal murni (tanpa efek samping), jadi aman dievaluasi di sini.
const d = new Function(`${code}; return { N, V, P, K, PR, G, EX, L, PHS };`)();

write('vocab.json', { nouns: d.N, verbs: d.V, phrases: d.P });
write('conjugations.json', { pronouns: d.PR, verbs: d.K });
write('quiz.json', d.G.map(([level, q, options, explain]) => ({ level, q, options, explain })));
write('exercises.json', d.EX);
write('lessons.json', {
  phases: d.PHS.map(([id, name, time, target]) => ({ id, name, time, target })),
  lessons: d.L.map(({ id, ph, t, m, ex }) => ({ id, phase: ph, title: t, materials: m, exercises: ex })),
});

// 3. Panduan (bagian <details class="sec"> di tab Panduan)
const guide = [];
const re = /<details class="sec" id="([^"]+)"[^>]*><summary><h2>([\s\S]*?)<\/h2><\/summary><div class="body">([\s\S]*?)<\/div><\/details>/g;
for (const m of html.matchAll(re)) guide.push({ id: m[1], title: m[2], html: m[3] });
write('guide.json', guide);
console.log(`Selesai: ${d.L.length} pelajaran, ${Object.keys(d.EX).length} latihan, ${d.G.length} soal kuis, ${guide.length} bagian panduan.`);
