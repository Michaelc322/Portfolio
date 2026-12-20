/**
 * ─────────────────────────────────────────────────────────────
 *  YOUR SOCIAL FEED
 * ─────────────────────────────────────────────────────────────
 *  Add a post by pasting its public link into this list. The newest
 *  post goes at the top. Supported platforms:
 *
 *  linkedin   https://www.linkedin.com/posts/michaelcarroll-dev_some-slug-activity-7123456789012345678-AbCd
 *             (or the "Embed this post" URL / an urn like urn:li:share:7123…)
 *  instagram  https://www.instagram.com/p/ABC123xyz/   or   /reel/ABC123xyz/
 *  youtube    https://youtu.be/VIDEO_ID  or  https://www.youtube.com/watch?v=VIDEO_ID  or /shorts/ID
 *  tiktok     https://www.tiktok.com/@handle/video/7123456789012345678
 *  photo      a local image in src/assets (no embed, just your own photo + caption)
 *
 *  Optional fields:
 *    caption  text shown under the embed (keep it short and fun)
 *    date     anything readable, e.g. 'May 2026'
 *    height   override the iframe height in px (LinkedIn posts vary a lot)
 *    tags     little chips like 'Career', 'Life', 'Pickleball'
 *
 *  Examples (uncomment and replace with real links):
 *
 *  { platform: 'linkedin',  url: 'https://www.linkedin.com/posts/...-activity-7xxxxxxxxxxxxxxxxxx-xxxx', caption: 'First week at BlackRock!', date: 'Aug 2026', tags: ['Career'] },
 *  { platform: 'instagram', url: 'https://www.instagram.com/p/XXXXXXXXXXX/', date: 'Jun 2026', tags: ['Life'] },
 *  { platform: 'tiktok',    url: 'https://www.tiktok.com/@thriftly/video/7xxxxxxxxxxxxxxxxxx', tags: ['Thriftly'] },
 * ─────────────────────────────────────────────────────────────
 */

export type Platform = 'linkedin' | 'instagram' | 'youtube' | 'tiktok' | 'photo';

export interface SocialPost {
  platform: Platform;
  /** Public post URL, or an asset path for `photo`. */
  url: string;
  caption?: string;
  date?: string;
  height?: number;
  tags?: string[];
  /** Alt text for photos. */
  alt?: string;
}

export const SOCIAL_POSTS: SocialPost[] = [
  {
    platform: 'instagram',
    url: 'https://www.instagram.com/p/DdU3L-lRR1H/',
    tags: ['Thriftly'],
    height: 800,
  },
  {
    platform: 'linkedin',
    // Resolved from https://lnkd.in/p/eTiwMZVx
    url: 'urn:li:activity:7355681599444709376',
    date: 'Jul 2025',
    tags: ['Reddit'],
    height: 640,
  },
  {
    platform: 'photo',
    url: 'assets/v2/michael-archway.jpg',
    alt: 'Michael in a suit and FSU graduation stole, leaning against a stone archway on campus',
    date: 'May 2026',
    tags: ['Milestone'],
  },
  {
    platform: 'photo',
    url: 'assets/v2/michael-campus.jpg',
    alt: 'Michael smiling on a tree-lined FSU campus path, wearing an FSU stole',
    date: 'May 2026',
    tags: ['Life'],
  },
];

/** Profiles shown in the feed header. Add/remove as you like. */
export const SOCIAL_PROFILES = [
  { label: 'LinkedIn', icon: 'fa-brands fa-linkedin', url: 'https://www.linkedin.com/in/michaelcarroll-dev/' },
  { label: 'GitHub', icon: 'fa-brands fa-github', url: 'https://github.com/Michaelc322' },
  // { label: 'Instagram', icon: 'fa-brands fa-instagram', url: 'https://www.instagram.com/YOUR_HANDLE/' },
];
