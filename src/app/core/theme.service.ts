import { Injectable, signal } from '@angular/core';

export type ThemeChoice = 'auto' | 'light' | 'dark';
const KEY = 'horaire.theme';

/** Thème de l'app : automatique (selon le téléphone), clair ou sombre. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly choice = signal<ThemeChoice>(this.read());
  private media = matchMedia('(prefers-color-scheme: dark)');

  constructor() {
    this.apply();
    this.media.addEventListener('change', () => this.apply());
  }

  set(c: ThemeChoice): void {
    try {
      if (c === 'auto') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, c);
    } catch {
      /* stockage indisponible */
    }
    this.choice.set(c);
    this.apply();
  }

  private apply(): void {
    const c = this.choice();
    const root = document.documentElement;
    if (c === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', c);
    const dark = c === 'dark' || (c === 'auto' && this.media.matches);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0e0e0f' : '#ffc21a');
  }

  private read(): ThemeChoice {
    try {
      const v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : 'auto';
    } catch {
      return 'auto';
    }
  }
}
