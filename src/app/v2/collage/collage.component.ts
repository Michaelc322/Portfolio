import { Component, ElementRef, NgZone, OnDestroy, OnInit, inject } from '@angular/core';
import { PROFILE, TRACKS } from '../data/portfolio-data';

interface Item {
  id: string;
  x: number;     // % of stage width (center of item)
  y: number;     // % of stage height
  rot: number;   // deg
  depth: number; // 0.2 (far) – 1.4 (near): drives parallax + z
  delay: number; // ms
}

/**
 * Hero: a loose pile of personal things around my name. Everything sits on
 * a different depth plane, drifts with the mouse, and can be picked up and moved.
 */
@Component({
  selector: 'app-collage',
  standalone: true,
  templateUrl: './collage.component.html',
  styleUrl: './collage.component.css',
})
export class CollageComponent implements OnInit, OnDestroy {
  private host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private zone = inject(NgZone);
  readonly profile = PROFILE;
  readonly disc = (TRACKS.find(t => t.title === 'Come a Little Closer') ?? TRACKS[0])?.cover ?? '';

  readonly items: Record<string, Item> = {
    campus:  { id: 'campus',  x: 14, y: 30, rot: -8,  depth: 0.9, delay: 100 },
    archway: { id: 'archway', x: 87, y: 70, rot: 6,   depth: 1.1, delay: 220 },
    bib:     { id: 'bib',     x: 14, y: 75, rot: 9,   depth: 0.7, delay: 340 },
    cd:      { id: 'cd',      x: 80, y: 24, rot: 0,   depth: 0.6, delay: 460 },
    app:     { id: 'app',     x: 58, y: 16, rot: -12, depth: 0.4, delay: 580 },
    ticket:  { id: 'ticket',  x: 40, y: 84, rot: -4,  depth: 0.8, delay: 700 },
  };
  readonly order = ['campus', 'archway', 'bib', 'cd', 'app', 'ticket'];

  private cleanup: (() => void)[] = [];
  private z = 10;

  ngOnInit() {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.zone.runOutsideAngular(() => {
      // Parallax
      if (fine && !calm) {
        let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
        const move = (e: PointerEvent) => {
          tx = (e.clientX / innerWidth) * 2 - 1;
          ty = (e.clientY / innerHeight) * 2 - 1;
        };
        const loop = () => {
          cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
          this.host.style.setProperty('--mx', cx.toFixed(4));
          this.host.style.setProperty('--my', cy.toFixed(4));
          raf = requestAnimationFrame(loop);
        };
        addEventListener('pointermove', move, { passive: true });
        loop();
        this.cleanup.push(() => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); });
      }

      // Scroll: the pile drifts apart and fades as you leave the hero
      const onScroll = () => {
        const p = Math.min(1, scrollY / innerHeight);
        this.host.style.setProperty('--sp', p.toFixed(4));
      };
      addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      this.cleanup.push(() => removeEventListener('scroll', onScroll));
    });
  }

  /** Pick an item up and move it around. */
  grab(ev: PointerEvent) {
    const el = ev.currentTarget as HTMLElement;
    if (ev.button !== 0) return;
    el.setPointerCapture(ev.pointerId);
    el.style.zIndex = String(++this.z);
    el.classList.add('held');
    const sx = ev.clientX, sy = ev.clientY;
    const ox = parseFloat(el.style.getPropertyValue('--dx') || '0');
    const oy = parseFloat(el.style.getPropertyValue('--dy') || '0');
    const move = (e: PointerEvent) => {
      el.style.setProperty('--dx', `${ox + e.clientX - sx}px`);
      el.style.setProperty('--dy', `${oy + e.clientY - sy}px`);
    };
    const up = () => {
      el.classList.remove('held');
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }

  ngOnDestroy() { this.cleanup.forEach(f => f()); }
}
