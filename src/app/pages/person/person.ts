import { ChangeDetectionStrategy, Component, computed, effect, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { longDate, relativeDate } from '../../core/dates';
import { personId } from '../../core/models';
import { RememberService } from '../../core/remember.service';
import { ScheduleService } from '../../core/schedule.service';
import { Avatar } from '../../ui/avatar';
import { DayStrip } from '../../ui/day-strip';
import { Icon } from '../../ui/icon';
import { SoftBreakPipe } from '../../ui/soft-break.pipe';

/** Fiche d'un employé pour une journée. */
@Component({
  selector: 'app-person',
  imports: [RouterLink, Icon, Avatar, DayStrip, SoftBreakPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './person.html',
  styleUrl: './person.scss',
})
export class PersonPage {
  /** Paramètres de l'adresse /jour/:date/:id */
  readonly date = input.required<string>();
  readonly id = input.required<string>();

  private schedule = inject(ScheduleService);
  private router = inject(Router);
  protected remember = inject(RememberService);

  protected readonly days = this.schedule.days;
  private readonly day = resource({
    params: () => this.date(),
    loader: ({ params }) => this.schedule.loadDay(params),
  });

  protected readonly loading = computed(() => this.day.isLoading() && !this.day.hasValue());
  protected readonly failed = computed(() => !!this.day.error());
  protected readonly person = computed(() => this.day.value()?.find((p) => personId(p) === this.id()) ?? null);
  /** Nom affiché même les jours sans affectation. */
  protected readonly knownName = signal('');
  protected readonly rel = computed(() => relativeDate(this.date()));
  protected readonly long = computed(() => longDate(this.date()));
  /** Aujourd'hui / Demain / Hier ; sinon la date est déjà affichée sous le nom. */
  protected readonly isRelative = computed(() => this.rel() !== this.long());
  protected readonly remembered = computed(() => {
    const me = this.remember.user();
    return !!me && personId(me) === this.id();
  });
  /** Jours (autour de la date affichée) où cet employé travaille. */
  protected readonly workDays = signal<Set<string>>(new Set());
  protected readonly justSaved = signal(false);

  constructor() {
    effect(() => {
      const p = this.person();
      if (p) this.knownName.set(p.name);
    });
    // Marque les jours de travail de l'employé dans la bande des jours (±7 jours publiés)
    effect(() => {
      const id = this.id();
      const date = this.date();
      const days = this.days();
      const i = days.indexOf(date);
      const around = days.slice(Math.max(0, i - 7), i + 8);
      Promise.all(
        around.map((d) => this.schedule.loadDay(d).then((ps) => (ps.some((p) => personId(p) === id) ? d : null), () => null)),
      ).then((hits) => {
        if (id === this.id()) this.workDays.set(new Set(hits.filter((d): d is string => !!d)));
      });
    });
  }

  protected toggleRemember(on: boolean): void {
    const name = this.person()?.name || this.knownName();
    if (on && name) {
      const p = this.person();
      this.remember.remember({ name, mat: p ? p.mat : this.id() === name ? '' : this.id() });
      this.justSaved.set(true);
      setTimeout(() => this.justSaved.set(false), 2500);
    } else {
      this.remember.forget();
    }
  }

  protected pickDay(d: string): void {
    this.router.navigate(['/jour', d, this.id()]);
  }
}
