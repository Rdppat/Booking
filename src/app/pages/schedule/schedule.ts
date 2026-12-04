import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { normalize, relativeDate } from '../../core/dates';
import { Person, personId } from '../../core/models';
import { RememberService } from '../../core/remember.service';
import { ScheduleService } from '../../core/schedule.service';
import { Avatar } from '../../ui/avatar';
import { DayStrip } from '../../ui/day-strip';
import { Icon } from '../../ui/icon';

/** Le raccourci « mon horaire » ne s'applique qu'une fois, à l'ouverture de l'app. */
let autoOpened = false;

@Component({
  selector: 'app-schedule',
  imports: [RouterOutlet, RouterLink, DayStrip, Icon, Avatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './schedule.html',
  styleUrl: './schedule.scss',
  host: { '[class.has-detail]': '!!selectedId()' },
})
export class SchedulePage {
  private router = inject(Router);
  private schedule = inject(ScheduleService);
  protected remember = inject(RememberService);

  protected readonly days = this.schedule.days;
  protected readonly date = signal<string | null>(null);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly people = signal<Person[]>([]);
  protected readonly state = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  protected readonly query = signal('');
  protected readonly zone = signal<string>('');
  protected readonly opening = signal(false);
  protected readonly notFound = signal(false);

  protected readonly relative = computed(() => (this.date() ? relativeDate(this.date()!) : ''));
  protected readonly zones = computed(() =>
    [...new Set(this.people().flatMap((p) => p.a.map((a) => a.zone)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')),
  );
  protected readonly filtered = computed(() => {
    const q = normalize(this.query().trim());
    const z = this.zone();
    return this.people().filter(
      (p) => (!z || p.a.some((a) => a.zone === z)) && (!q || normalize(p.name + ' ' + p.mat).includes(q)),
    );
  });
  protected readonly id = personId;

  constructor() {
    const sub = this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.sync());
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());
    this.init();
  }

  private async init(): Promise<void> {
    try {
      const days = await this.schedule.loadDays();
      if (!days.length) {
        this.state.set('empty');
        return;
      }
      await this.sync();
    } catch {
      this.state.set('error');
    }
  }

  /** Lit la date et l'employé dans l'adresse, puis charge la journée. */
  private async sync(): Promise<void> {
    if (!this.schedule.loaded()) return;
    let r = this.router.routerState.snapshot.root;
    while (r.firstChild) r = r.firstChild;
    const date: string | undefined = r.params['date'];
    const id: string | undefined = r.params['id'];
    this.selectedId.set(id ?? null);

    if (!date) {
      // Ouverture de l'app : employé mémorisé → directement à son horaire le plus récent
      const me = this.remember.user();
      if (me && !autoOpened) {
        autoOpened = true;
        if (await this.openMine(true)) return;
      }
      autoOpened = true;
      const d = this.schedule.defaultDay(this.days());
      if (d) this.router.navigate(['/jour', d], { replaceUrl: true });
      return;
    }
    autoOpened = true;
    if (date !== this.date()) {
      this.date.set(date);
      this.state.set('loading');
      try {
        this.people.set(await this.schedule.loadDay(date));
        this.state.set('ready');
      } catch {
        this.state.set('error');
      }
    }
  }

  /** Ouvre l'horaire le plus récent de l'employé mémorisé. */
  protected async openMine(replace = false): Promise<boolean> {
    const me = this.remember.user();
    if (!me) return false;
    this.opening.set(true);
    this.notFound.set(false);
    try {
      const hit = await this.schedule.latestFor(me);
      if (hit) {
        this.router.navigate(['/jour', hit.date, personId(hit.person)], { replaceUrl: replace });
        return true;
      }
      this.notFound.set(true);
      return false;
    } catch {
      return false;
    } finally {
      this.opening.set(false);
    }
  }

  protected pickDay(d: string): void {
    const id = this.selectedId();
    this.router.navigate(id ? ['/jour', d, id] : ['/jour', d]);
  }

  protected retry(): void {
    this.state.set('loading');
    this.schedule.loadDays(true).then(() => this.init(), () => this.state.set('error'));
  }
}
