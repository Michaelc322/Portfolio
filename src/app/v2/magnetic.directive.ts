import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';

/** Pulls an element gently toward the pointer while hovered. */
@Directive({ selector: '[magnetic]', standalone: true })
export class MagneticDirective implements OnInit, OnDestroy {
  @Input() magneticStrength = 0.35;
  private el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private zone = inject(NgZone);
  private off: (() => void) | null = null;

  ngOnInit() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.zone.runOutsideAngular(() => {
      const el = this.el;
      el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * this.magneticStrength;
        const dy = (e.clientY - (r.top + r.height / 2)) * this.magneticStrength;
        el.style.transition = 'transform .2s cubic-bezier(.16,1,.3,1)';
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      };
      const leave = () => {
        el.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1)';
        el.style.transform = '';
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      this.off = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
    });
  }

  ngOnDestroy() { this.off?.(); }
}
