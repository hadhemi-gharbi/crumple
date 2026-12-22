import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, PLATFORM_ID,
  effect, inject, input, output, untracked, viewChild,
} from '@angular/core';
import { Sheet, warmUp, type MatiereType } from '../core/sheet';

@Component({
  selector: 'app-matiere',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #inner [inert]="active()"><ng-content /></div>`,
  styles: `:host { display: block; position: relative; }`,
})
export class MatiereComponent {
  /** La matière de la carte : papier, soie, verre, or, vin, flamme, origami, petales, encre ou givre. */
  readonly type = input.required<MatiereType>();
  /** true : la carte s'en va. false : elle revient. Modifiable en plein mouvement. */
  readonly active = input.required<boolean>();
  /** Papier seulement : où tombe la boule. Sans cible, elle sort par le bas de l'écran. */
  readonly target = input<Element | null>(null);
  /** Couleur du verso, en rouge, vert, bleu de 0 à 1. */
  readonly back = input<[number, number, number]>([0.93, 0.95, 1]);
  /** Émis quand le mouvement est fini. */
  readonly done = output<boolean>();

  private readonly inner = viewChild<ElementRef<HTMLElement>>('inner');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private sheet?: Sheet;

  constructor() {
    effect(() => {
      const active = this.active();
      const inner = this.inner()?.nativeElement;
      if (!inner || !this.browser) return;
      // Hors de la zone : l'animation ne relance pas la détection de changements à chaque image.
      this.zone.runOutsideAngular(() => {
        if (!this.sheet) { this.sheet = new Sheet(this.host.nativeElement, inner); void warmUp(inner); }
        const [type, back] = untracked(() => [this.type(), this.back()] as const);
        this.sheet.play(active, type, back, () => this.target(), (a) => this.zone.run(() => this.done.emit(a)));
      });
    });

    inject(DestroyRef).onDestroy(() => this.sheet?.destroy());
  }
}
