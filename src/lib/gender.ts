import type { Article } from '../data/types';

/** Aturan bantu untuk menebak gender (dari catatan A1 "Genus-Regeln"). */
export function genderHint(word: string, article: Article): string {
  const w = word.toLowerCase();
  if (/(ung|heit|keit|schaft|ion|tät|ei|ik|ur|enz|anz)$/.test(w))
    return 'Akhiran -ung, -heit, -keit, -schaft, -ion, -tät, -ei, -ik, -ur hampir selalu die.';
  if (/(chen|lein)$/.test(w)) return 'Akhiran -chen / -lein selalu das (benda kecil).';
  if (/(um|ment)$/.test(w)) return 'Akhiran -um / -ment biasanya das.';
  if (/(tag|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)$/.test(w))
    return 'Hari dan bulan selalu der.';
  if (/^(morgen|mittag|abend)$/.test(w)) return 'Bagian hari selalu der (kecuali die Nacht).';
  if (/^(winter|sommer|herbst|frühling)$/.test(w)) return 'Musim selalu der.';
  if (/(ig|ling|ant|us)$/.test(w)) return 'Akhiran -ig, -ling, -ant, -us selalu der.';
  if (/(in)$/.test(w) && article === 'die') return 'Akhiran -in untuk orang perempuan selalu die (die Lehrerin).';
  if (/e$/.test(w))
    return article === 'die'
      ? 'Kata berakhiran -e sangat sering die.'
      : 'Kata berakhiran -e biasanya die, tapi ini pengecualian — hafalkan!';
  if (/(er|el|en|or)$/.test(w))
    return article === 'der'
      ? 'Akhiran -er, -el, -en, -or hampir selalu der.'
      : 'Akhiran -er/-el/-en biasanya der, tapi ini pengecualian — hafalkan!';
  return 'Tidak ada aturan pasti: hafalkan bersama artikel dan warnanya.';
}

export const ARTICLE_LABEL: Record<Article, string> = {
  der: 'maskulin',
  die: 'feminin',
  das: 'netral',
};
