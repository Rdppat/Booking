import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon } from '../../ui/icon';

/** Panneau de droite (ordinateur) quand aucun employé n'est choisi. */
@Component({
  selector: 'app-empty-panel',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty">
      <span class="ico"><app-icon name="user" [size]="28" /></span>
      <h2>Choisis ton nom</h2>
      <p>Ton affectation, ton véhicule et tes coéquipiers s’afficheront ici.</p>
    </div>
  `,
  styles: `
    :host{display:block;height:100%}
    .empty{height:100%;min-height:420px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
      border:1.5px dashed var(--line);border-radius:var(--r-lg);color:var(--muted);padding:32px}
    .ico{width:64px;height:64px;border-radius:50%;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;margin-bottom:14px}
    h2{color:var(--text);margin:0 0 6px;font-size:1.2rem}
    p{margin:0;max-width:280px}
  `,
})
export class EmptyPanel {}
