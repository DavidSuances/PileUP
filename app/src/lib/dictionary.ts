import raw from '@/data/words.json';

export type Entry = { hanzi: string; pinyin: string; meanings: string[] };

export const ENTRIES: Entry[] = (raw as [string, string, string][]).map(([hanzi, pinyin, es]) => ({
  hanzi,
  pinyin,
  meanings: es.split(';').map((m) => m.trim()),
}));

/** Quita acentos y tonos, pasa a minúsculas y deja solo letras, números y caracteres chinos. */
export function plain(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9一-鿿]/g, '');
}

/** Busca en caracteres, pinyin (con o sin tonos) y español. Devuelve las coincidencias ordenadas. */
export function search(query: string): Entry[] {
  const q = query.trim();
  const p = plain(q);
  if (!p) return [];
  const score = (e: Entry): number => {
    if (e.hanzi === q) return 100;
    if (plain(e.pinyin) === p) return 90;
    if (e.meanings.some((m) => plain(m) === p)) return 80;
    if (e.hanzi.includes(q)) return 60;
    if (plain(e.pinyin).startsWith(p)) return 50;
    if (e.meanings.some((m) => plain(m).includes(p))) return 40;
    return 0;
  };
  return ENTRIES.map((e) => [score(e), e] as const)
    .filter(([s]) => s > 0)
    .sort((a, b) => b[0] - a[0])
    .map(([, e]) => e);
}

const V = 'aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ';
const SYLLABLE = new RegExp(
  `(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[${V}]+(ng(?![${V}])|n(?![${V}])|r(?![${V}]))?`,
  'gi',
);
const MARKS: Record<string, 1 | 2 | 3 | 4> = { '̄': 1, '́': 2, '̌': 3, '̀': 4 };

export type Syllable = { text: string; tone: 1 | 2 | 3 | 4 | 5 };

/** Divide un pinyin con tildes en sílabas con su tono (5 = neutro). Los espacios se conservan como sílabas de tono 0. */
export function syllables(pinyin: string): (Syllable | { text: string; tone: 0 })[] {
  const out: (Syllable | { text: string; tone: 0 })[] = [];
  let last = 0;
  for (const m of pinyin.matchAll(SYLLABLE)) {
    if (m.index! > last) out.push({ text: pinyin.slice(last, m.index), tone: 0 });
    const nfd = m[0].normalize('NFD');
    const mark = Object.keys(MARKS).find((k) => nfd.includes(k));
    out.push({ text: m[0], tone: mark ? MARKS[mark] : 5 });
    last = m.index! + m[0].length;
  }
  if (last < pinyin.length) out.push({ text: pinyin.slice(last), tone: 0 });
  return out;
}
