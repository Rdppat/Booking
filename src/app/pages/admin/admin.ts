import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { longDate } from '../../core/dates';
import { auth } from '../../core/auth';
import { SheetGrid, buildDay, parseSheet } from '../../core/parser';
import { ScheduleService } from '../../core/schedule.service';
import { Icon } from '../../ui/icon';

interface Published {
  date: string;
  count: number;
}

/** Espace administrateur : connexion et publication du fichier Excel de la semaine. */
@Component({
  selector: 'app-admin',
  imports: [Icon, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class AdminPage {
  private schedule = inject(ScheduleService);

  protected readonly user = signal<User | null | undefined>(undefined);
  protected readonly loginError = signal('');
  protected readonly busy = signal(false);
  protected readonly status = signal<{ kind: 'info' | 'ok' | 'err'; text: string } | null>(null);
  protected readonly published = signal<Published[]>([]);
  protected readonly dragging = signal(false);
  protected readonly long = longDate;

  constructor() {
    const off = onAuthStateChanged(auth, (u) => this.user.set(u));
    inject(DestroyRef).onDestroy(off);
  }

  protected async login(email: string, password: string): Promise<void> {
    this.loginError.set('');
    this.busy.set(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      this.loginError.set('Connexion refusée. Vérifie le courriel et le mot de passe.');
    } finally {
      this.busy.set(false);
    }
  }

  protected logout(): void {
    signOut(auth);
    this.published.set([]);
    this.status.set(null);
  }

  protected onDrop(e: DragEvent): void {
    e.preventDefault();
    this.dragging.set(false);
    const f = e.dataTransfer?.files?.[0];
    if (f) this.publish(f);
  }

  protected onPick(input: HTMLInputElement): void {
    const f = input.files?.[0];
    if (f) this.publish(f);
    input.value = '';
  }

  /** Lit chaque onglet (date en case Q1) et publie la journée dans Firestore. */
  private async publish(file: File): Promise<void> {
    if (!/\.xls[xm]$/i.test(file.name)) {
      this.status.set({ kind: 'err', text: 'Choisis un fichier Excel (.xlsx ou .xlsm).' });
      return;
    }
    this.busy.set(true);
    this.published.set([]);
    this.status.set({ kind: 'info', text: 'Lecture du fichier…' });
    try {
      const XLSX = await import('xlsx');
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
      const res: Published[] = [];
      for (const name of wb.SheetNames) {
        const ws = wb.Sheets[name];
        const q = ws['Q1']?.v;
        if (!(q instanceof Date)) continue;
        const date = new Date(q.getTime() + 12 * 3600e3).toISOString().slice(0, 10);
        const grid: SheetGrid = {
          get: (r, c) => ws[XLSX.utils.encode_cell({ r: r - 1, c: c - 1 })]?.v ?? null,
          merges: (ws['!merges'] || []).map((m) => [m.s.r + 1, m.s.c + 1, m.e.r + 1, m.e.c + 1] as [number, number, number, number]),
        };
        const people = buildDay(parseSheet(grid));
        this.status.set({ kind: 'info', text: `Publication du ${longDate(date)}…` });
        await this.schedule.publishDay(date, people);
        res.push({ date, count: people.length });
        this.published.set([...res]);
      }
      await this.schedule.loadDays(true);
      this.status.set(
        res.length
          ? { kind: 'ok', text: `${res.length} journée${res.length > 1 ? 's' : ''} publiée${res.length > 1 ? 's' : ''}.` }
          : { kind: 'err', text: 'Aucun onglet valide trouvé (la date doit être en case Q1).' },
      );
    } catch (err) {
      this.status.set({ kind: 'err', text: 'Erreur : ' + (err instanceof Error ? err.message : String(err)) });
    } finally {
      this.busy.set(false);
    }
  }
}
