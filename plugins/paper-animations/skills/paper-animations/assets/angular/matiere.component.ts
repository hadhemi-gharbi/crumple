import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, PLATFORM_ID,
  effect, inject, input, output, viewChild,
} from '@angular/core';
import { PaperSheet, warmUp } from '../core/paper';

@Component({
  selector: 'app-matiere',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #inner [inert]="active()"><ng-content /></div>`,
  styles: `:host { display: block; position: relative; }`,
})
export class MatiereComponent {
  /** La matière de la carte. Le papier est la première ; les autres suivront. */
  readonly type = input<'papier'>('papier');
  /** true : la carte est froissée et jetée. false : elle revient. Modifiable en plein mouvement. */
  readonly active = input.required<boolean>();
  /** Où tombe la boule. Sans cible, elle sort par le bas de l'écran. */
  readonly target = input<Element | null>(null);
  /** Couleur du verso, en rouge, vert, bleu de 0 à 1. */
  readonly back = input<[number, number, number]>([0.93, 0.95, 1]);
  /** Émis quand le mouvement est fini. */
  readonly done = output<boolean>();

  private readonly inner = viewChild<ElementRef<HTMLElement>>('inner');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private sheet?: PaperSheet;

  constructor() {
    effect(() => {
      const inner = this.inner()?.nativeElement;
      if (inner && this.browser) this.zone.runOutsideAngular(() => void warmUp(inner));
    });

    effect(() => {
      const active = this.active();
      const inner = this.inner()?.nativeElement;
      if (!inner || !this.browser || (!active && !this.sheet)) return;
      this.sheet ??= new PaperSheet(this.host.nativeElement, inner, this.back());
      const sheet = this.sheet;
      // Hors de la zone : l'animation ne relance pas la détection de changements à chaque image.
      this.zone.runOutsideAngular(() =>
        sheet.play(active, () => this.target(), (a) => this.zone.run(() => this.done.emit(a))),
      );
    });

    inject(DestroyRef).onDestroy(() => this.sheet?.destroy());
  }
}
