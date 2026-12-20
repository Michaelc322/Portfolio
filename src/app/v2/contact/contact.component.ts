import { Component, computed, signal } from '@angular/core';
import { PROFILE } from '../data/portfolio-data';
import { RevealDirective } from '../reveal.directive';
import { MagneticDirective } from '../magnetic.directive';

/**
 * A fill-in-the-blanks note instead of a boxy form. It posts to /api/contact
 * (a Vercel function, see api/contact.js), so Michael's address is never in
 * the page for scrapers to find.
 */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RevealDirective, MagneticDirective],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent {
  readonly profile = PROFILE;

  readonly topics = [
    'a website for my business',
    'redesigning a site I already have',
    'an app idea I can\'t stop thinking about',
    'a role on my team',
    'something else entirely',
    'nothing much, just saying hi',
  ];
  readonly timelines = ['as soon as possible', 'in the next month or two', 'whenever the time is right'];

  readonly name = signal('');
  readonly topic = signal(this.topics[0]);
  readonly timeline = signal(this.timelines[1]);
  readonly email = signal('');
  readonly extra = signal('');
  /** Honeypot: real people never see this field, bots tend to fill it. */
  readonly website = signal('');
  readonly status = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');
  readonly touched = signal(false);

  readonly emailOk = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(this.email().trim()));
  readonly ready = computed(() => this.name().trim().length > 1 && this.emailOk());
  readonly isProject = computed(() => this.topics.indexOf(this.topic()) < 3);

  /** Width for an inline input, in ch, so the blank grows as you type. */
  w(value: string, placeholder: string) { return Math.max(value.length, placeholder.length) + 1; }

  val(ev: Event) { return (ev.target as HTMLInputElement).value; }

  private body() {
    const lines = [
      `Hey Michael,`,
      ``,
      `I'm ${this.name().trim()} and I'm reaching out about ${this.topic()}.` +
        (this.isProject() ? ` Ideally ${this.timeline()}.` : ''),
    ];
    if (this.extra().trim()) lines.push('', this.extra().trim());
    lines.push('', `You can reach me at ${this.email().trim()}.`);
    return lines.join('\n');
  }

  async send(ev: Event) {
    ev.preventDefault();
    this.touched.set(true);
    if (!this.ready() || this.status() === 'sending') return;
    this.status.set('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: this.name().trim(),
          email: this.email().trim(),
          subject: `Hi from ${this.name().trim()}: ${this.topic()}`,
          message: this.body(),
          website: this.website(),
        }),
      });
      this.status.set(res.ok ? 'sent' : 'error');
    } catch {
      this.status.set('error');
    }
  }
}
