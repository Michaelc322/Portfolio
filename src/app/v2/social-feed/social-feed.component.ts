import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PROFILE } from '../data/portfolio-data';
import { Platform, SOCIAL_POSTS, SOCIAL_PROFILES, SocialPost } from '../data/social-posts';
import { RevealDirective } from '../reveal.directive';

interface FeedItem extends SocialPost {
  embed: SafeResourceUrl | null;
  /** Link to open the original post. */
  href: string;
  frameHeight: number;
  aspect: string | null;
}

const PLATFORM_META: Record<Platform, { label: string; icon: string; color: string }> = {
  linkedin: { label: 'LinkedIn', icon: 'fa-brands fa-linkedin', color: '#0a66c2' },
  instagram: { label: 'Instagram', icon: 'fa-brands fa-instagram', color: '#d62976' },
  youtube: { label: 'YouTube', icon: 'fa-brands fa-youtube', color: '#ff0000' },
  tiktok: { label: 'TikTok', icon: 'fa-brands fa-tiktok', color: '#131210' },
  photo: { label: 'Photo', icon: 'fa-solid fa-camera', color: '#ff4f1a' },
};

/**
 * Turns a public post URL into an embeddable iframe URL.
 * Only these known hosts are ever embedded; anything else returns null.
 */
export function toEmbedUrl(post: SocialPost): string | null {
  const url = post.url.trim();
  switch (post.platform) {
    case 'linkedin': {
      const urn = url.match(/urn:li:(share|activity|ugcPost):\d+/)?.[0]
        ?? (url.match(/activity[-:](\d{10,})/) ? `urn:li:activity:${url.match(/activity[-:](\d{10,})/)![1]}` : null)
        ?? (url.match(/ugcPost[-:](\d{10,})/) ? `urn:li:ugcPost:${url.match(/ugcPost[-:](\d{10,})/)![1]}` : null);
      return urn ? `https://www.linkedin.com/embed/feed/update/${urn}` : null;
    }
    case 'instagram': {
      const m = url.match(/instagram\.com\/(p|reel|tv)\/([\w-]+)/);
      return m ? `https://www.instagram.com/${m[1]}/${m[2]}/embed/` : null;
    }
    case 'youtube': {
      const id = url.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1];
      return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
    }
    case 'tiktok': {
      const id = url.match(/\/video\/(\d+)/)?.[1];
      return id ? `https://www.tiktok.com/embed/v2/${id}` : null;
    }
    default:
      return null;
  }
}

@Component({
  selector: 'app-social-feed',
  standalone: true,
  imports: [RevealDirective],
  templateUrl: './social-feed.component.html',
  styleUrl: './social-feed.component.css',
})
export class SocialFeedComponent {
  private sanitizer = inject(DomSanitizer);

  readonly profile = PROFILE;
  readonly links = SOCIAL_PROFILES;
  readonly meta = PLATFORM_META;

  readonly items: FeedItem[] = SOCIAL_POSTS.map(post => {
    const embedUrl = toEmbedUrl(post);
    const isShort = post.platform === 'youtube' && post.url.includes('/shorts/');
    return {
      ...post,
      embed: embedUrl ? this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl) : null,
      href: post.url,
      frameHeight: post.height ?? ({ linkedin: 600, instagram: 680, tiktok: 740, youtube: 0, photo: 0 } as const)[post.platform],
      aspect: post.platform === 'youtube' ? (isShort ? '9 / 16' : '16 / 9') : null,
    };
  });

  readonly filter = signal<Platform | 'all'>('all');

  readonly platforms = computed(() => {
    const present = new Set(this.items.map(i => i.platform));
    return (Object.keys(PLATFORM_META) as Platform[]).filter(p => present.has(p));
  });

  readonly visible = computed(() =>
    this.filter() === 'all' ? this.items : this.items.filter(i => i.platform === this.filter())
  );

  /** Photo currently opened in the lightbox. */
  readonly lightbox = signal<FeedItem | null>(null);

  @HostListener('document:keydown.escape')
  closeLightbox() { this.lightbox.set(null); }

  count(p: Platform) { return this.items.filter(i => i.platform === p).length; }
}
