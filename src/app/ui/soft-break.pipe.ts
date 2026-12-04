import { Pipe, PipeTransform } from '@angular/core';

/** Permet aux longs textes comme « RIOUX/LAVIGNE/BARRETTE » de passer à la ligne après « / » ou « - ». */
@Pipe({ name: 'softBreak' })
export class SoftBreakPipe implements PipeTransform {
  transform(v: string | null | undefined): string {
    return (v ?? '').replace(/([/\-])/g, '$1\u200b');
  }
}
