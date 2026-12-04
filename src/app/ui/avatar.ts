import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { initials } from '../core/dates';

const TONES = ['#DA291C', '#111111', '#FBE5E3', '#E8E8E8', '#F6C9C4', '#3A3A3A'];

/** Pastille ronde avec les initiales. */
@Component({
  selector: 'app-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ text() }}`,
  host: {
    '[style.width.px]': 'size()',
    '[style.height.px]': 'size()',
    '[style.fontSize.px]': 'size() * 0.36',
    '[style.background]': 'bg()',
    '[style.color]': 'fg()',
    'aria-hidden': 'true',
  },
  styles: `:host{border-radius:50%;display:inline-grid;place-items:center;font-weight:700;flex:none;letter-spacing:.02em;
    box-shadow:0 0 0 2px var(--card)}`,
})
export class Avatar {
  readonly name = input.required<string>();
  readonly size = input(40);
  protected readonly text = computed(() => initials(this.name()));
  private readonly tone = computed(() => {
    let h = 0;
    for (const ch of this.name()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return TONES[h % TONES.length];
  });
  protected readonly bg = this.tone;
  protected readonly fg = computed(() => (['#DA291C', '#111111', '#3A3A3A'].includes(this.tone()) ? '#FFFFFF' : '#111'));
}
