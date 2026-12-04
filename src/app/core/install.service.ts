import { Injectable, signal } from '@angular/core';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Bouton « Installer l'app » (Android / ordinateur) et astuce pour iPhone. */
@Injectable({ providedIn: 'root' })
export class InstallService {
  private evt: InstallPromptEvent | null = null;
  readonly canPrompt = signal(false);
  readonly online = signal(navigator.onLine);
  readonly standalone =
    matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
  readonly isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  constructor() {
    addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.evt = e as InstallPromptEvent;
      this.canPrompt.set(true);
    });
    addEventListener('appinstalled', () => {
      this.evt = null;
      this.canPrompt.set(false);
    });
    addEventListener('online', () => this.online.set(true));
    addEventListener('offline', () => this.online.set(false));
  }

  async prompt(): Promise<void> {
    if (!this.evt) return;
    await this.evt.prompt();
    await this.evt.userChoice;
    this.evt = null;
    this.canPrompt.set(false);
  }
}
