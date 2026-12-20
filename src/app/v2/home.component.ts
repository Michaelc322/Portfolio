import { AfterViewInit, Component, NgZone, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CollageComponent } from './collage/collage.component';
import { ChaptersComponent } from './chapters/chapters.component';
import { MusicComponent } from './music/music.component';
import { SocialFeedComponent } from './social-feed/social-feed.component';
import { ContactComponent } from './contact/contact.component';
import { CursorComponent } from './cursor.component';
import { RevealDirective } from './reveal.directive';
import { ExperienceComponent } from './experience/experience.component';
import { PROFILE } from './data/portfolio-data';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CollageComponent, ChaptersComponent, ExperienceComponent, MusicComponent, SocialFeedComponent, ContactComponent,
            CursorComponent, RevealDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly profile = PROFILE;
  readonly year = new Date().getFullYear();

  readonly nav = [
    { id: 'story', label: 'Story' },
    { id: 'work', label: 'Work' },
    { id: 'music', label: 'Music' },
    { id: 'lately', label: 'Lately' },
  ];

  readonly localTime = signal('');
  readonly night = signal(false);

  private timers: ReturnType<typeof setTimeout>[] = [];
  private zone = inject(NgZone);
  private offScroll?: () => void;

  ngOnInit() {
    this.updateTime();
    this.timers.push(setInterval(() => this.updateTime(), 30_000));
  }

  ngAfterViewInit() {
    // Flip the nav to light text whenever what's visible under it is a dark section.
    this.zone.runOutsideAngular(() => {
      let raf = 0;
      const check = () => {
        raf = 0;
        const stack = document.elementsFromPoint(innerWidth / 2, 34);
        const under = stack.find(el => !el.closest('.nav'));
        const dark = !!under?.closest('[data-night]');
        if (dark !== this.night()) this.zone.run(() => this.night.set(dark));
      };
      const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
      addEventListener('scroll', onScroll, { passive: true });
      check();
      this.offScroll = () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
    });
  }

  ngOnDestroy() {
    this.timers.forEach(t => clearTimeout(t));
    this.offScroll?.();
  }

  private updateTime() {
    this.localTime.set(new Intl.DateTimeFormat('en-US', {
      hour: 'numeric', minute: '2-digit', timeZone: this.profile.timeZone,
    }).format(new Date()));
  }

  go(id: string, ev?: Event) {
    ev?.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
