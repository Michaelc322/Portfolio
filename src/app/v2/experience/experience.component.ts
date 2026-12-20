import { Component } from '@angular/core';
import { EXPERIENCE } from '../data/portfolio-data';
import { RevealDirective } from '../reveal.directive';

/** A short, ledger-style list of roles. */
@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [RevealDirective],
  template: `
    <header class="head" reveal>
      <p class="eyebrow">Work</p>
      <h2>Where I've been, <em>and where I am now.</em></h2>
    </header>

    <ol class="list">
      @for (r of roles; track r.company) {
        <li class="row" [class.now]="r.current" reveal>
          <span class="when">{{ r.when }}</span>
          <div class="who">
            <h3>
              @if (r.url) {
                <a [href]="r.url" target="_blank" rel="noopener noreferrer" data-cursor="visit">{{ r.company }}</a>
              } @else {
                {{ r.company }}
              }
              @if (r.current) { <span class="badge"><i aria-hidden="true"></i>Now</span> }
            </h3>
            <p class="role">{{ r.role }}</p>
          </div>
          <p class="note">{{ r.note }}</p>
          <span class="place">{{ r.place }}</span>
        </li>
      }
    </ol>

  `,
  styles: [`
    :host { display: block; max-width: 1320px; margin: 0 auto; padding: clamp(96px, 14vw, 180px) clamp(20px, 5vw, 64px); }
    .head { margin-bottom: clamp(40px, 6vw, 72px); }
    .eyebrow { font: 400 12px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); margin-bottom: 18px; }
    h2 { font: 400 clamp(36px, 5vw, 72px)/1.02 var(--sans); letter-spacing: -.045em; color: var(--ink); max-width: 16ch; }
    h2 em { font-family: var(--serif); font-style: italic; letter-spacing: -.02em; color: var(--ink-2); }

    .list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--rule); }
    .row {
      display: grid; grid-template-columns: 180px minmax(0, 1.3fr) minmax(0, 1fr) 140px; gap: 24px; align-items: baseline;
      padding: 28px 0; border-bottom: 1px solid var(--rule);
      transition: padding-left .5s var(--ease-out, ease-out), background-color .4s;
    }
    .row:hover { padding-left: 14px; }
    .when, .place { font: 400 12px/1.4 var(--mono); letter-spacing: .04em; text-transform: uppercase; color: var(--ink-3); }
    .place { text-align: right; }
    h3 { display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
         font: 400 clamp(26px, 2.6vw, 38px)/1.05 var(--sans); letter-spacing: -.035em; color: var(--ink); }
    h3 a { text-decoration: none; background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size .45s; }
    h3 a:hover { background-size: 100% 1px; }
    .role { margin-top: 8px; font: italic 400 20px/1.2 var(--serif); color: var(--ink-2); }
    .note { font: 400 15px/1.5 var(--sans); color: var(--ink-2); max-width: 34ch; }
    .badge {
      display: inline-flex; align-items: center; gap: 7px; padding: 5px 10px 5px 9px; border-radius: 99px;
      border: 1px solid var(--rule); font: 400 11px/1 var(--mono); letter-spacing: .06em; text-transform: uppercase; color: var(--ink-2);
    }
    .badge i { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 0 rgba(200, 85, 61, .5); animation: pulse 2.2s infinite; }
    @keyframes pulse { 70% { box-shadow: 0 0 0 7px rgba(200, 85, 61, 0); } 100% { box-shadow: 0 0 0 0 rgba(200, 85, 61, 0); } }


    @media (max-width: 900px) {
      .row { grid-template-columns: 1fr auto; gap: 6px 16px; padding: 24px 0; }
      .row:hover { padding-left: 0; }
      .when { grid-column: 1; grid-row: 1; }
      .place { grid-column: 2; grid-row: 1; }
      .who { grid-column: 1 / -1; margin-top: 8px; }
      .note { grid-column: 1 / -1; margin-top: 4px; }
    }
    @media (prefers-reduced-motion: reduce) { .badge i { animation: none; } }
  `],
})
export class ExperienceComponent {
  readonly roles = EXPERIENCE;
}
