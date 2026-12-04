import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { dayNumber, shortWeekday, todayIso } from '../core/dates';

/** Bande horizontale des jours publiés (inspirée du calendrier des maquettes). */
@Component({
  selector: 'app-day-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="head">
      <span class="month">{{ month() }}</span>
      <span class="count">{{ days().length }} jour{{ days().length > 1 ? 's' : '' }} publié{{ days().length > 1 ? 's' : '' }}</span>
    </div>
    <div class="strip" role="listbox" aria-label="Choisir un jour">
      @for (d of days(); track d) {
        <button
          role="option"
          class="day"
          [class.sel]="d === selected()"
          [class.today]="d === today"
          [class.off]="marked() && !marked()!.has(d)"
          [attr.aria-selected]="d === selected()"
          [attr.data-day]="d"
          (click)="pick.emit(d)"
        >
          <span class="wd">{{ wd(d) }}</span>
          <span class="n">{{ num(d) }}</span>
          @if (marked()?.has(d)) { <span class="dot"></span> }
        </button>
      }
    </div>
  `,
  styles: `
    :host{display:block}
    .head{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}
    .month{font-weight:600;text-transform:capitalize}
    .count{font-size:.8rem;color:var(--muted)}
    .strip{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:2px 2px 6px;scrollbar-width:none}
    .strip::-webkit-scrollbar{display:none}
    .day{flex:none;width:52px;height:68px;border-radius:18px;border:1px solid var(--line);background:var(--card);color:var(--text);
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;scroll-snap-align:center;position:relative;font:inherit;
      transition:transform .12s, background .12s}
    .day:hover{transform:translateY(-1px)}
    .wd{font-size:.7rem;color:var(--muted);text-transform:capitalize}
    .n{font-size:1.1rem;font-weight:700}
    .today{border-color:var(--accent)}
    .sel{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
    .sel .wd{color:rgba(255,255,255,.8)}
    .sel .dot{background:var(--on-accent)}
    .off{opacity:.45}
    .dot{position:absolute;bottom:7px;width:5px;height:5px;border-radius:50%;background:var(--accent)}
  `,
})
export class DayStrip {
  readonly days = input.required<string[]>();
  readonly selected = input<string | null>(null);
  /** Jours à marquer d'un point (ex. jours où l'employé travaille). */
  readonly marked = input<Set<string> | null>(null);
  readonly pick = output<string>();

  protected readonly today = todayIso();
  protected readonly wd = shortWeekday;
  protected readonly num = dayNumber;
  protected readonly month = computed(() => {
    const s = this.selected();
    return s ? new Date(s + 'T12:00').toLocaleDateString('fr-CA', { month: 'long', year: 'numeric' }) : '';
  });

  private host = inject(ElementRef<HTMLElement>);

  constructor() {
    // Garde le jour choisi visible dans la bande
    effect(() => {
      const s = this.selected();
      this.days();
      setTimeout(() => {
        const strip = this.host.nativeElement.querySelector('.strip') as HTMLElement | null;
        const el = strip?.querySelector(`[data-day="${s}"]`) as HTMLElement | null;
        if (strip && el) strip.scrollTo({ left: el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
      });
    });
  }
}
