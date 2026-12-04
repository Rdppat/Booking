import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { InstallService } from './core/install.service';
import { ThemeService } from './core/theme.service';
import { Icon } from './ui/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!install.online()) {
      <div class="offline" role="status"><app-icon name="offline" [size]="16" /> Hors ligne : horaires enregistrés sur cet appareil</div>
    }
    <header class="top">
      <a class="brand" routerLink="/" aria-label="Accueil">
        <img class="logo" src="icons/icon-192.png" alt="" width="38" height="38" />
        <span class="name">Horaire<small>RDP–PAT</small></span>
      </a>
      <div class="actions">
        <img class="borough" src="logo-rdp-pat.png" alt="Rivière-des-Prairies–Pointe-aux-Trembles, Montréal" height="52" />
        @if (install.canPrompt()) {
          <button class="btn btn-dark btn-sm" (click)="install.prompt()"><app-icon name="download" [size]="16" /> Installer</button>
        } @else if (install.isIos && !install.standalone) {
          <button class="btn btn-ghost btn-sm" (click)="iosHint.set(!iosHint())"><app-icon name="download" [size]="16" /> Installer</button>
        }
        <a class="icon-btn gear" routerLink="/reglages" aria-label="Réglages" title="Réglages"><app-icon name="settings" [size]="20" /></a>
      </div>
    </header>
    @if (iosHint()) {
      <div class="ios-hint card">
        <p>Sur iPhone : touche <app-icon name="share" [size]="16" /> <b>Partager</b>, puis <b>Sur l’écran d’accueil</b>.</p>
        <button class="icon-btn" (click)="iosHint.set(false)" aria-label="Fermer"><app-icon name="close" [size]="18" /></button>
      </div>
    }
    <router-outlet />
  `,
  styles: `
    :host{display:block;min-height:100dvh}
    .offline{display:flex;gap:8px;align-items:center;justify-content:center;background:var(--accent);color:var(--on-accent);font-size:.85rem;padding:8px}
    .top{max-width:var(--maxw);margin:0 auto;padding:14px var(--pad) 6px;display:flex;align-items:center;justify-content:space-between}
    .actions{display:flex;align-items:center;gap:8px}
    .gear{width:40px;height:40px;background:var(--card);border:1px solid var(--line);color:var(--text)}
    .brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:1.05rem;color:var(--text);text-decoration:none}
    .logo{width:38px;height:38px;border-radius:11px;flex:none;display:block}
    .name{display:flex;flex-direction:column;line-height:1.1}
    .name small{font-size:.72rem;font-weight:500;color:var(--muted);letter-spacing:.02em}
    .brand,.name{min-width:0}
    .borough{height:52px;width:auto;border-radius:12px;background:#fff;padding:4px 8px;display:none}
    @media (min-width:700px){.borough{display:block}.name small{display:none}}
    .ios-hint{max-width:calc(var(--maxw) - 2 * var(--pad));margin:6px auto 0;display:flex;align-items:center;justify-content:space-between;gap:12px}
    .ios-hint p{margin:0;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    @media (max-width: 899px){ .ios-hint{margin:6px var(--pad) 0} }
  `,
})
export class App {
  protected readonly install = inject(InstallService);
  protected readonly iosHint = signal(false);
  private readonly theme = inject(ThemeService); // applique le thème choisi au démarrage
}
