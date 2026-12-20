import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';

/**
 * A two-part cursor: a precise dot plus a trailing ring that swells over
 * anything interactive. Elements can set data-cursor="drag" (etc.) to show a label.
 * Disabled on touch devices and for reduced motion.
 */
@Component({
  selector: 'app-cursor',
  standalone: true,
  template: `
    <div class="ring" #ring><span #label></span></div>
    <div class="dot" #dot></div>
  `,
  styles: [`
    :host { position: fixed; inset: 0; pointer-events: none; z-index: 9999; display: none; }
    :host(.on) { display: block; }
    .dot, .ring { position: fixed; left: 0; top: 0; border-radius: 50%; will-change: transform; }
    .dot { width: 6px; height: 6px; margin: -3px 0 0 -3px; background: var(--ink); transition: background .4s, opacity .3s; }
    .ring {
      width: 34px; height: 34px; margin: -17px 0 0 -17px; border: 1px solid rgba(27,25,22,.4);
      display: grid; place-items: center;
      transition: width .5s var(--ease-out), height .5s var(--ease-out), margin .5s var(--ease-out),
                  background .3s, border-color .3s, opacity .3s;
    }
    .ring span {
      font: 500 10px/1 var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--bg);
      opacity: 0; transition: opacity .2s;
    }
    :host(.hover) .ring { width: 56px; height: 56px; margin: -28px 0 0 -28px; background: rgba(27,25,22,.05); border-color: var(--ink); }
    :host(.label) .ring { width: 78px; height: 78px; margin: -39px 0 0 -39px; background: var(--ink); border-color: var(--ink); }
    :host(.label) .ring span { opacity: 1; }
    :host(.label) .dot { opacity: 0; }
    :host(.down) .ring { width: 24px; height: 24px; margin: -12px 0 0 -12px; }
    :host(.gone) .dot, :host(.gone) .ring { opacity: 0; }
    :host(.night) .dot { background: var(--night-ink); }
    :host(.night) .ring { border-color: rgba(239,232,220,.45); }
    :host(.night.hover) .ring { border-color: var(--night-ink); background: rgba(239,232,220,.08); }
    :host(.night.label) .ring { background: var(--night-ink); border-color: var(--night-ink); }
    :host(.night.label) .ring span { color: var(--night); }
  `],
})
export class CursorComponent implements OnInit, OnDestroy {
  @ViewChild('dot', { static: true }) dot!: ElementRef<HTMLElement>;
  @ViewChild('ring', { static: true }) ring!: ElementRef<HTMLElement>;
  @ViewChild('label', { static: true }) label!: ElementRef<HTMLElement>;
  private host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private zone = inject(NgZone);
  private raf = 0;
  private x = -100; private y = -100; private rx = -100; private ry = -100;
  private cleanup: (() => void)[] = [];

  ngOnInit() {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || calm) return;

    this.zone.runOutsideAngular(() => {
      this.host.classList.add('on');
      document.documentElement.classList.add('has-cursor');

      const move = (e: PointerEvent) => {
        this.x = e.clientX; this.y = e.clientY;
        this.host.classList.remove('gone');
        const t = (e.target as Element)?.closest?.('a, button, [data-cursor], iframe, input, textarea') as HTMLElement | null;
        const text = t?.dataset?.['cursor'] ?? '';
        this.host.classList.toggle('hover', !!t && !text);
        this.host.classList.toggle('label', !!text);
        this.label.nativeElement.textContent = text;
        this.host.classList.toggle('night', !!(e.target as Element)?.closest?.('[data-night]'));
      };
      const down = () => this.host.classList.add('down');
      const up = () => this.host.classList.remove('down');
      const leave = () => this.host.classList.add('gone');
      addEventListener('pointermove', move, { passive: true });
      addEventListener('pointerdown', down);
      addEventListener('pointerup', up);
      document.addEventListener('pointerleave', leave);
      this.cleanup.push(() => {
        removeEventListener('pointermove', move);
        removeEventListener('pointerdown', down);
        removeEventListener('pointerup', up);
        document.removeEventListener('pointerleave', leave);
        document.documentElement.classList.remove('has-cursor');
      });

      const loop = () => {
        this.rx += (this.x - this.rx) * 0.18;
        this.ry += (this.y - this.ry) * 0.18;
        this.dot.nativeElement.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;
        this.ring.nativeElement.style.transform = `translate3d(${this.rx}px, ${this.ry}px, 0)`;
        this.raf = requestAnimationFrame(loop);
      };
      loop();
    });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    this.cleanup.forEach(f => f());
  }
}
