/**
 * All of the copy for the v2 site lives here, so you can edit the words
 * without touching layout code. Voice: casual, first person, short.
 */

export const PROFILE = {
  name: 'Michael Carroll',
  firstName: 'Michael',
  location: 'Atlanta, GA',
  timeZone: 'America/New_York',
  linkedin: 'https://www.linkedin.com/in/michaelcarroll-dev/',
  github: 'https://github.com/Michaelc322',
  photos: {
    archway: 'assets/v2/michael-archway.jpg',
    campus: 'assets/v2/michael-campus.jpg',
  },
};

export interface Chapter {
  id: string;
  place: string;
  when: string;
  title: string;
  body: string;
  photo?: string;
  photoAlt?: string;
  /** Big typographic stand-in when there's no photo. */
  glyph?: string;
}

/** The story, in order. Thriftly gets its own scene after these. */
export const CHAPTERS: Chapter[] = [
  {
    id: 'tallahassee',
    place: 'Tallahassee',
    when: '2022 – 2026',
    title: 'Where it started.',
    body: 'Four years at Florida State studying computer science. I graduated magna cum laude and helped start FSU\'s AWS Cloud Club and our ColorStack chapter along the way.',
    photo: 'assets/v2/michael-campus.jpg',
    photoAlt: 'Michael on Florida State\'s tree-lined campus, wearing an FSU stole',
  },
];

export const THRIFTLY = {
  name: 'Thriftly',
  when: 'Sep 2025 – now',
  line: 'I started a company.',
  blurb: 'The college marketplace for buying and selling on campus. Verified students trade dorm furniture, textbooks, electronics, clothes and bikes with people at their own school, with built-in chat and a social feed to follow friends and catch new listings nearby.',
  image: 'assets/thriftlywebpage.png',
  logo: 'assets/thriftly-red-logo.png',
  live: 'https://thriftly.us/',
  stats: [
    { value: 1200, suffix: '+', label: 'verified students' },
  ],
};

export interface Track {
  title: string;
  artist: string;
  /** Spotify track id: the part after /track/ in the share link. */
  spotifyId: string;
  /** Album art from Spotify's CDN. */
  cover: string;
}

/**
 * What's on repeat. To add a song: in Spotify, Share → Copy link, and take
 * the id after /track/. For the cover, open
 * https://open.spotify.com/oembed?url=<that link> and copy the image hash
 * from thumbnail_url onto https://i.scdn.co/image/.
 */
export const TRACKS: Track[] = [
  {
    title: 'Free Your Mind',
    artist: 'Prospa, Cloonee, Sybil',
    spotifyId: '39hHUnYBmyMwprzRaPODCX',
    cover: 'https://i.scdn.co/image/ab67616d00001e02769df37ccc6cc044169ea2f7',
  },
  {
    title: 'VOGUE',
    artist: 'Don Toliver, Tame Impala, FKA twigs',
    spotifyId: '3QfpOyHrXIma6x7Im5n0MF',
    cover: 'https://i.scdn.co/image/ab67616d00001e02ad0dbb36cb180aab1a3e17ae',
  },
  {
    title: 'Come a Little Closer',
    artist: 'Cage The Elephant',
    spotifyId: '4sebUbjqbcgDSwG6PbSGI0',
    cover: 'https://i.scdn.co/image/ab67616d00001e02fb1cb900d28642e668d77b12',
  },
  {
    title: 'Kiss on My List',
    artist: 'Daryl Hall & John Oates',
    spotifyId: '7cDzJyC95jtGO9zAeZsWOg',
    cover: 'https://i.scdn.co/image/ab67616d00001e02fe1a9aa59e3c6189a09ae37a',
  },
];

export interface Role {
  company: string;
  role: string;
  place: string;
  when: string;
  note: string;
  current?: boolean;
  url?: string;
}

/** Where I've worked, in a few lines. Newest first. */
export const EXPERIENCE: Role[] = [
  {
    company: 'BlackRock',
    role: 'Software Engineer Analyst',
    place: 'Atlanta, GA',
    when: 'Aug 2026 – Now',
    note: 'Building fund workflows on the eFront platform.',
    current: true,
  },
  {
    company: 'Thriftly',
    role: 'Founder & Lead Engineer',
    place: 'Tallahassee, FL',
    when: 'Sep 2025 – Now',
    note: 'A student-only marketplace, built from scratch.',
    current: true,
    url: 'https://thriftly.us/',
  },
  {
    company: 'Reddit',
    role: 'Software Engineer Intern',
    place: 'New York, NY',
    when: 'Summer 2025',
    note: 'Internal tools for the Safety team.',
  },
  {
    company: 'Diverse Computing',
    role: 'Software Engineer Intern',
    place: 'Tallahassee, FL',
    when: 'Jan 2024 – May 2025',
    note: 'Faster, safer apps for law-enforcement agencies.',
  },
];
