import { Injectable, signal } from '@angular/core';
import { RememberedUser } from './models';

const KEY = 'horaire.moi';

/** Mémorise l'employé sur cet appareil pour ouvrir directement son horaire. */
@Injectable({ providedIn: 'root' })
export class RememberService {
  readonly user = signal<RememberedUser | null>(this.read());

  remember(u: RememberedUser): void {
    try {
      localStorage.setItem(KEY, JSON.stringify({ name: u.name, mat: u.mat }));
    } catch {
      /* stockage indisponible (navigation privée) */
    }
    this.user.set({ name: u.name, mat: u.mat });
  }

  forget(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    this.user.set(null);
  }

  is(u: RememberedUser): boolean {
    const me = this.user();
    return !!me && me.name === u.name && me.mat === u.mat;
  }

  private read(): RememberedUser | null {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      return v && typeof v.name === 'string' ? { name: v.name, mat: String(v.mat || '') } : null;
    } catch {
      return null;
    }
  }
}
