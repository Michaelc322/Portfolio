import { AfterViewInit, Component, ElementRef, HostListener, NgZone, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { TRACKS, Track } from '../data/portfolio-data';
import { RevealDirective } from '../reveal.directive';

/* Minimal typing for Spotify's iFrame API. */
interface SpotifyController {
  loadUri(uri: string): void;
  play(): void;
  togglePlay(): void;
  addListener(ev: 'ready' | 'playback_update', cb: (e: any) => void): void;
  destroy(): void;
}
interface SpotifyIFrameAPI {
  createController(el: HTMLElement, opts: { uri: string; width?: string | number; height?: number }, cb: (c: SpotifyController) => void): void;
}
declare global {
  interface Window { onSpotifyIframeApiReady?: (api: SpotifyIFrameAPI) => void; __spotifyApi?: SpotifyIFrameAPI; }
}

/**
 * "On repeat": a coverflow of 3D CD jewel cases. Click one to open it;
 * the disc slides out and spins while the Spotify player is playing.
 */
@Component({
  selector: 'app-music',
  standalone: true,
  imports: [RevealDirective],
  templateUrl: './music.component.html',
  styleUrl: './music.component.css',
})
export class MusicComponent implements AfterViewInit, OnDestroy {
  private zone = inject(NgZone);
  private sanitizer = inject(DomSanitizer);
  readonly tracks = TRACKS;
  readonly selected = signal(Math.min(2, TRACKS.length - 1));
  readonly current = computed<Track | undefined>(() => this.tracks[this.selected()]);
  readonly playing = signal(false);
  /** Set if Spotify's API can't load: falls back to a plain embed iframe. */
  readonly fallback = signal(false);
  readonly fallbackSrc = computed(() => {
    const t = this.current();
    return t ? this.sanitizer.bypassSecurityTrustResourceUrl(`https://open.spotify.com/embed/track/${t.spotifyId}?utm_source=generator&theme=0`) : null;
  });

  @ViewChild('player') player?: ElementRef<HTMLElement>;
  private controller?: SpotifyController;
  private timer?: ReturnType<typeof setTimeout>;
  private wantsPlay = false;

  ngAfterViewInit() {
    if (!this.tracks.length || !this.player) return;
    this.zone.runOutsideAngular(() => {
      const create = (api: SpotifyIFrameAPI) => {
        clearTimeout(this.timer);
        const t = this.current()!;
        api.createController(this.player!.nativeElement, { uri: `spotify:track:${t.spotifyId}`, width: '100%', height: 152 }, c => {
          this.controller = c;
          c.addListener('playback_update', e => {
            const paused = !!e?.data?.isPaused;
            this.zone.run(() => this.playing.set(!paused));
          });
          c.addListener('ready', () => {
            if (this.wantsPlay) { this.wantsPlay = false; c.play(); }
          });
        });
      };
      if (window.__spotifyApi) { create(window.__spotifyApi); return; }
      window.onSpotifyIframeApiReady = api => { window.__spotifyApi = api; create(api); };
      if (!document.getElementById('spotify-iframe-api')) {
        const s = document.createElement('script');
        s.id = 'spotify-iframe-api';
        s.src = 'https://open.spotify.com/embed/iframe-api/v1';
        s.async = true;
        s.onerror = () => this.zone.run(() => this.fallback.set(true));
        document.body.appendChild(s);
      }
      this.timer = setTimeout(() => { if (!this.controller) this.zone.run(() => this.fallback.set(true)); }, 8000);
    });
  }

  pick(i: number) {
    if (i === this.selected()) { this.toggle(); return; }
    this.selected.set(i);
    this.playing.set(false);
    const t = this.tracks[i];
    if (this.controller) {
      this.wantsPlay = true;
      this.controller.loadUri(`spotify:track:${t.spotifyId}`);
      // Browsers that allow it start right away; otherwise the player's own button works.
      setTimeout(() => this.controller?.play(), 600);
    }
  }

  /**
   * Chromium sometimes delivers clicks on nested 3D faces to the container
   * instead of the case under the pointer, so resolve the case from the point.
   */
  onFlowClick(ev: MouseEvent) {
    if ((ev.target as Element).closest('.case')) return; // the case's own handler ran
    const hit = document.elementsFromPoint(ev.clientX, ev.clientY)
      .map(el => el.closest('.case') as HTMLElement | null)
      .find(Boolean);
    const i = hit ? Number(hit.dataset['i']) : NaN;
    if (!Number.isNaN(i)) this.pick(i);
  }

  toggle() { this.controller?.togglePlay(); }
  prev() { this.pick((this.selected() - 1 + this.tracks.length) % this.tracks.length); }
  next() { this.pick((this.selected() + 1) % this.tracks.length); }

  /** Coverflow placement for case i relative to the selected one. */
  place(i: number): string {
    const d = i - this.selected();
    const a = Math.abs(d);
    if (d === 0) return 'translate3d(0, 0, 120px) rotateY(0deg)';
    const x = Math.sign(d) * (190 + (a - 1) * 120);
    return `translate3d(${x}px, 0, ${-a * 110}px) rotateY(${-Math.sign(d) * 52}deg)`;
  }

  @HostListener('keydown.arrowleft') onLeft() { this.prev(); }
  @HostListener('keydown.arrowright') onRight() { this.next(); }

  ngOnDestroy() {
    clearTimeout(this.timer);
    this.controller?.destroy();
  }
}
