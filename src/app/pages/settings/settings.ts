import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Location } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RememberService } from '../../core/remember.service';
import { ThemeChoice, ThemeService } from '../../core/theme.service';
import { Avatar } from '../../ui/avatar';
import { Icon } from '../../ui/icon';

/** Réglages : thème, employé mémorisé, accès administrateur. */
@Component({
  selector: 'app-settings',
  imports: [RouterLink, Icon, Avatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <button class="back" (click)="goBack()"><app-icon name="back" /> Retour</button>
      <h1 class="title">Réglages</h1>

      <section class="card">
        <h2>Apparence</h2>
        <div class="seg" role="radiogroup" aria-label="Thème">
          @for (o of options; track o.value) {
            <button
              role="radio"
              [attr.aria-checked]="theme.choice() === o.value"
              [class.on]="theme.choice() === o.value"
              (click)="theme.set(o.value)"
            >
              <app-icon [name]="o.icon" [size]="18" />
              <span>{{ o.label }}</span>
            </button>
          }
        </div>
        <p class="sub">« Auto » suit le réglage clair ou sombre de ton appareil.</p>
      </section>

      <section class="card">
        <h2>Mon horaire</h2>
        @if (remember.user(); as me) {
          <div class="me">
            <app-avatar [name]="me.name" [size]="40" />
            <span class="me-txt"><b>{{ me.name }}</b><small>Mémorisé sur cet appareil</small></span>
            <button class="btn btn-ghost btn-sm" (click)="remember.forget()">Oublier</button>
          </div>
        } @else {
          <p class="sub">Aucun nom mémorisé. Coche « Se souvenir de moi » sur ta fiche pour ouvrir l’app directement sur ton horaire.</p>
        }
      </section>

      <section class="card about">
        <img src="logo-rdp-pat.png" alt="Rivière-des-Prairies–Pointe-aux-Trembles, Montréal" />
        <p class="sub">Horaire du jour · Arrondissement de Rivière-des-Prairies–Pointe-aux-Trembles</p>
      </section>

      <a class="card row" routerLink="/admin">
        <span class="ico"><app-icon name="lock" [size]="18" /></span>
        <span class="row-txt"><b>Espace administrateur</b><small>Publier le fichier Excel de la semaine</small></span>
        <app-icon name="next" />
      </a>
    </div>
  `,
  styles: `
    .wrap{max-width:560px;margin:0 auto;padding:8px var(--pad) 40px;display:flex;flex-direction:column;gap:14px}
    .back{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:var(--muted);font-weight:500;cursor:pointer;padding:4px 0}
    .title{font-size:clamp(1.8rem,5vw,2.3rem);margin:0 0 4px;letter-spacing:-0.02em}
    h2{margin:0 0 12px;font-size:1rem}
    .sub{margin:10px 0 0;color:var(--muted);font-size:.88rem}
    .seg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:var(--soft);padding:5px;border-radius:99px}
    .seg button{display:flex;align-items:center;justify-content:center;gap:6px;border:0;background:none;color:var(--text);
      padding:10px 4px;border-radius:99px;cursor:pointer;font-weight:500;min-width:0}
    .seg button.on{background:var(--accent);color:var(--on-accent);font-weight:600}
    @media (max-width:400px){.seg app-icon{display:none}}
    .seg span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .me{display:flex;align-items:center;gap:12px}
    .me-txt,.row-txt{flex:1;min-width:0;display:flex;flex-direction:column}
    .me-txt b,.row-txt b{overflow-wrap:anywhere}
    small{color:var(--muted);font-size:.82rem}
    .row{display:flex;align-items:center;gap:12px;text-decoration:none;color:var(--text)}
    .about{display:flex;flex-direction:column;align-items:center;text-align:center}
    .about img{width:100%;max-width:300px;height:auto;background:#fff;border-radius:14px;padding:10px 14px}
    .ico{width:38px;height:38px;border-radius:12px;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;flex:none}
  `,
})
export class SettingsPage {
  protected theme = inject(ThemeService);
  protected remember = inject(RememberService);
  private location = inject(Location);

  protected readonly options: { value: ThemeChoice; label: string; icon: string }[] = [
    { value: 'auto', label: 'Auto', icon: 'monitor' },
    { value: 'light', label: 'Clair', icon: 'sun' },
    { value: 'dark', label: 'Sombre', icon: 'moon' },
  ];

  protected goBack(): void {
    if (history.length > 1) this.location.back();
    else location.hash = '#/';
  }
}
