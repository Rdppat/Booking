export function isoOf(d: Date): string {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function todayIso(): string {
  return isoOf(new Date());
}

const at = (iso: string) => new Date(iso + 'T12:00');

/** « vendredi 4 décembre » */
export function longDate(iso: string): string {
  return at(iso).toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** « ven. » */
export function shortWeekday(iso: string): string {
  return at(iso).toLocaleDateString('fr-CA', { weekday: 'short' }).replace('.', '');
}

export function dayNumber(iso: string): number {
  return at(iso).getDate();
}

/** « Aujourd'hui », « Demain », « Hier » ou la date longue. */
export function relativeDate(iso: string): string {
  const t = todayIso();
  const diff = Math.round((at(iso).getTime() - at(t).getTime()) / 864e5);
  if (diff === 0) return 'Aujourd’hui';
  if (diff === 1) return 'Demain';
  if (diff === -1) return 'Hier';
  return longDate(iso);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
}


export function normalize(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
