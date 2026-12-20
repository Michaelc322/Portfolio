import { Directive, ElementRef, Input, OnDestroy, OnInit, inject } from '@angular/core';

/** Fades/slides an element in the first time it scrolls into view. */
@Directive({ selector: '[reveal]', standalone: true })
export class RevealDirective implements OnInit, OnDestroy {
  /** Optional stagger delay in ms. */
  @Input() revealDelay = 0;
  private el = inject(ElementRef<HTMLElement>);
  private io?: IntersectionObserver;

  ngOnInit() {
    const node: HTMLElement = this.el.nativeElement;
    if (typeof IntersectionObserver === 'undefined' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('revealed');
      return;
    }
    node.classList.add('reveal');
    node.style.transitionDelay = `${this.revealDelay}ms`;
    this.io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          node.classList.add('revealed');
          this.io?.disconnect();
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    this.io.observe(node);
  }

  ngOnDestroy() { this.io?.disconnect(); }
}
