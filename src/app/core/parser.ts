import { Assignment, Mate, Person } from './models';

/**
 * Accès à une feuille Excel en coordonnées 1-based (ligne, colonne),
 * avec la liste des cellules fusionnées [r1, c1, r2, c2].
 */
export interface SheetGrid {
  get(r: number, c: number): unknown;
  merges: [number, number, number, number][];
}

interface Row {
  name: string;
  mat: string;
  a: Assignment;
}

interface Found {
  name: string;
  mat: string;
  fn: string;
  veh: string;
}

/** Colonnes où commence chaque bloc (fonction | nom | véhicule). */
const BLOCKS = [2, 5, 8, 11, 14, 17];

/**
 * Lit une feuille de l'horaire hebdomadaire.
 * Même logique que l'ancienne version (index.html), pour rester compatible
 * avec le fichier Excel existant.
 */
export function parseSheet(g: SheetGrid): Row[] {
  const T = (r: number, c: number): string => {
    const v = g.get(r, c);
    return v == null ? '' : String(v).replace(/\s+/g, ' ').trim();
  };

  // Cellules fusionnées sur plusieurs lignes (notes, pas des employés)
  const multi = new Set<string>();
  for (const [r1, c1, r2, c2] of g.merges) {
    if (r2 > r1) for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) multi.add(r + ',' + c);
  }

  const split = (s: string) => {
    const m = s.match(/^(.*?)\s*(E?\d{4,6})$/);
    return m && m[1] ? { name: m[1].trim(), mat: m[2] } : { name: s, mat: '' };
  };

  const person = (r: number, i: number): Found | null => {
    const f = BLOCKS[i];
    if (!/^\d{3}$/.test(T(r, f))) return null;
    const n = T(r, f + 1);
    if (!n || multi.has(r + ',' + (f + 1)) || !/[A-Za-zÀ-ÿ]/.test(n)) return null;
    const p = split(n);
    return { name: p.name, mat: p.mat, fn: T(r, f), veh: T(r, f + 2) };
  };

  const out: Row[] = [];
  const add = (p: Found, a: Assignment) => out.push({ name: p.name, mat: p.mat, a });

  // Zone principale (lignes 4 à 52)
  const sect: (string | null)[] = [null, null, null, null, null, null];
  for (let r = 4; r <= 52; r++) {
    for (let i = 0; i < 6; i++) {
      const f = BLOCKS[i];
      const h = T(r, f);
      if ((i >= 3 && h && !/^\d{3}$/.test(h) && r <= 40) || (i === 5 && h && !/^\d{3}$/.test(h))) sect[i] = h;
      if (r > 40 && i < 5) continue;
      const p = person(r, i);
      if (!p) continue;
      const zone = T(2, f);
      const cm = T(3, f);
      const label = sect[i] || (i < 4 ? T(r, 1) : '') || zone;
      add(p, { label, zone, cm, fn: p.fn, veh: p.veh });
    }
  }

  // Collectes diverses : équipes
  const teams: [number, number, number, number][] = [
    [41, 42, 43, 45],
    [47, 48, 49, 51],
  ];
  for (const [rc, rh, r1, r2] of teams) {
    const cm = T(rc, 2);
    for (let i = 0; i < 5; i++) {
      const th = T(rh, BLOCKS[i]);
      const label = 'COLLECTES DIVERSES' + (th ? ' – ' + th : '');
      const m: Found[] = [];
      let note = '';
      for (let r = r1; r <= r2; r++) {
        const p = person(r, i);
        if (p) m.push(p);
        else {
          const n = T(r, BLOCKS[i] + 1);
          if (n && multi.has(r + ',' + (BLOCKS[i] + 1))) note = n;
        }
      }
      if (!m.length) continue;
      const chef = m[0].fn !== '446' ? m[0] : null;
      const mates = m.filter((x) => x !== chef);
      const veh = chef ? chef.veh : m.find((x) => x.veh)?.veh || '';
      for (const p of m) {
        const isChef = p === chef;
        const others: Mate[] = mates.filter((x) => x !== p).map((x) => ({ name: x.name, fn: x.fn }));
        add(p, {
          label,
          zone: 'COLLECTES',
          cm,
          fn: p.fn,
          veh: isChef ? veh : p.veh || veh,
          role: isChef ? 'chef' : 'coequipier',
          chef: chef && !isChef ? { name: chef.name, fn: chef.fn } : null,
          mates: others,
          note,
        });
      }
    }
  }
  return out;
}

/** Regroupe les lignes par employé et trie par nom. */
export function buildDay(rows: Row[]): Person[] {
  const map = new Map<string, Person>();
  for (const r of rows) {
    const k = r.name + '|' + r.mat;
    if (!map.has(k)) map.set(k, { name: r.name, mat: r.mat, a: [] });
    map.get(k)!.a.push(r.a);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}
