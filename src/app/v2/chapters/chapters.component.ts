import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, QueryList, ViewChildren, inject, signal } from '@angular/core';
import { CHAPTERS, Chapter, THRIFTLY } from '../data/portfolio-data';

type Card = { kind: 'chapter'; c: Chapter } | { kind: 'thriftly' };

/**
 * The story as a stack of full-screen cards. Each card pins, and as the
 * next one slides up over it, it tips back into the page in 3D.
 */
@Component({
  selector: 'app-chapters',
  standalone: true,
  templateUrl: './chapters.component.html',
  styleUrl: './chapters.component.css',
})
export class ChaptersComponent implements AfterViewInit, OnDestroy {
  private zone = inject(NgZone);
  readonly t = THRIFTLY;
  readonly cards: Card[] = [
    { kind: 'chapter', c: CHAPTERS[0] },
    { kind: 'thriftly' },
  ];
  readonly counts = signal(THRIFTLY.stats.map(() => 0));

  @ViewChildren('card') cardEls!: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('stats') statsEl!: QueryList<ElementRef<HTMLElement>>;
  private off: (() => void)[] = [];

  ngAfterViewInit() {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = this.cardEls.map(r => r.nativeElement);

    this.zone.runOutsideAngular(() => {
      if (!calm) {
        const update = () => {
          const small = innerWidth < 900;
          for (let i = 0; i < els.length; i++) {
            const inner = els[i].firstElementChild as HTMLElement;
            const next = els[i + 1];
            let o = 0;
            if (next && !small) {
              const top = next.getBoundingClientRect().top;
              o = Math.min(1, Math.max(0, 1 - top / innerHeight));
            }
            inner.style.transform = o
              ? `translateZ(${-o * 160}px) rotateX(${o * 9}deg) scale(${1 - o * 0.05})`
              : '';
            inner.style.filter = o ? `brightness(${1 - o * 0.35})` : '';
          }
        };
        addEventListener('scroll', update, { passive: true });
        update();
        this.off.push(() => removeEventListener('scroll', update));
      }

      // Count the Thriftly numbers up once they're on screen.
      const statsNode = this.statsEl.first?.nativeElement;
      const targets = this.t.stats.map(s => s.value);
      if (!statsNode || calm) { this.zone.run(() => this.counts.set(targets)); return; }
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const k = Math.min(1, (now - start) / 1600);
          const ease = 1 - Math.pow(1 - k, 4);
          this.zone.run(() => this.counts.set(targets.map(v => Math.round(v * ease))));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, { threshold: 0.5 });
      io.observe(statsNode);
      this.off.push(() => io.disconnect());
    });
  }

  ngOnDestroy() { this.off.forEach(f => f()); }
}
