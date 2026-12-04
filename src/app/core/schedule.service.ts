import { Injectable, signal } from '@angular/core';
import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Person, RememberedUser, personId } from './models';
import { todayIso } from './dates';

/**
 * Accès aux horaires publiés.
 * Firestore : collection « jours », un document par date (AAAA-MM-JJ),
 * champ « json » = liste des employés (même format que l'ancienne version).
 */
@Injectable({ providedIn: 'root' })
export class ScheduleService {
  /** Dates publiées, triées. */
  readonly days = signal<string[]>([]);
  readonly loaded = signal(false);

  private cache = new Map<string, Promise<Person[]>>();
  private daysPromise: Promise<string[]> | null = null;

  loadDays(force = false): Promise<string[]> {
    if (!this.daysPromise || force) {
      this.daysPromise = getDocs(collection(db, 'jours'))
        .then((s) => s.docs.map((d) => d.id).sort())
        .then((d) => {
          this.days.set(d);
          this.loaded.set(true);
          return d;
        })
        .catch((e) => {
          this.daysPromise = null;
          throw e;
        });
    }
    return this.daysPromise;
  }

  loadDay(date: string): Promise<Person[]> {
    if (!this.cache.has(date)) {
      const p = getDoc(doc(db, 'jours', date)).then((d) =>
        d.exists() ? (JSON.parse(d.data()['json']) as Person[]) : [],
      );
      p.catch(() => this.cache.delete(date));
      this.cache.set(date, p);
    }
    return this.cache.get(date)!;
  }

  async publishDay(date: string, people: Person[]): Promise<void> {
    await setDoc(doc(db, 'jours', date), { json: JSON.stringify(people) });
    this.cache.set(date, Promise.resolve(people));
  }

  /** Date par défaut : aujourd'hui si publiée, sinon la prochaine, sinon la dernière. */
  defaultDay(days: string[]): string | null {
    if (!days.length) return null;
    const t = todayIso();
    return days.find((d) => d >= t) ?? days[days.length - 1];
  }

  /**
   * Horaire le plus récent d'un employé mémorisé :
   * aujourd'hui, puis les prochains jours, puis les jours passés (du plus récent au plus ancien).
   */
  async latestFor(u: RememberedUser): Promise<{ date: string; person: Person } | null> {
    const days = await this.loadDays();
    const t = todayIso();
    const future = days.filter((d) => d >= t);
    const past = days.filter((d) => d < t).reverse();
    const id = personId(u);
    for (const date of [...future, ...past].slice(0, 30)) {
      const people = await this.loadDay(date);
      const person = people.find((p) => personId(p) === id);
      if (person) return { date, person };
    }
    return null;
  }
}
