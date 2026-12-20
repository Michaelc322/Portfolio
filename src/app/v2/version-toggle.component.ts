import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';

/**
 * Small floating pill to get back from the original (v1) design. It only
 * renders on /v1, so the old site stays an if-you-know-you-know thing.
 */
@Component({
  selector: 'app-version-toggle',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (isV1()) {
    <nav class="vt" aria-label="Site version">
      <a routerLink="/" [class.on]="!isV1()" [attr.aria-current]="!isV1() ? 'page' : null">v2</a>
      <a routerLink="/v1" [class.on]="isV1()" [attr.aria-current]="isV1() ? 'page' : null"
         title="The original version of this site">v1</a>
    </nav>
    }
  `,
  styles: [`
    .vt {
      position: fixed; left: 16px; bottom: 16px; z-index: 1000;
      display: flex; gap: 2px; padding: 4px;
      background: rgba(27, 25, 22, .8); border: 1px solid rgba(247, 244, 238, .14); backdrop-filter: blur(8px);
      border-radius: 999px; box-shadow: 0 8px 24px -8px rgba(0,0,0,.4);
      font: 500 11px/1 'Geist Mono', ui-monospace, monospace; letter-spacing: .1em; text-transform: uppercase;
    }
    a {
      color: #cfc6ba; text-decoration: none; padding: 7px 12px; border-radius: 999px;
      transition: background .2s, color .2s;
    }
    a:hover { color: #fff; }
    a.on { background: #f2eee6; color: #1b1916; box-shadow: inset 0 1px 0 rgba(255,255,255,.5); }
    a:focus-visible { outline: 1.5px solid #f2eee6; outline-offset: 2px; }
  `]
})
export class VersionToggleComponent {
  private router = inject(Router);
  isV1 = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => e.urlAfterRedirects.startsWith('/v1'))
    ),
    { initialValue: false }
  );
}
