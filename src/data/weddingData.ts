import type { SlideDefinition, WeddingProfileConfig } from '../types/wedding';

export const WEDDING_CHAPTERS: SlideDefinition[] = [
  {
    id: 'welcome',
    index: 0,
    label: '01. Welcome',
    shortTitle: 'Welcome',
    moodTitle: 'Acoustic Worship Prelude',
  },
  {
    id: 'invitation',
    index: 1,
    label: '02. Wedding Invitation',
    shortTitle: 'Invitation',
    moodTitle: 'Uplifting Worship Melody',
  },
  {
    id: 'couple',
    index: 2,
    label: '03. Meet the Couple',
    shortTitle: 'Couple',
    moodTitle: 'Warm Fingerpicked Guitar',
  },
  {
    id: 'story',
    index: 3,
    label: '04. Our Love Story',
    shortTitle: 'Story',
    moodTitle: 'Graceful Acoustic Ballad',
  },
  {
    id: 'ceremony',
    index: 4,
    label: '05. Wedding Ceremony',
    shortTitle: 'Ceremony',
    moodTitle: 'Sanctuary Worship & Pad',
  },
  {
    id: 'reception',
    index: 5,
    label: '06. Reception',
    shortTitle: 'Reception',
    moodTitle: 'Joyful Acoustic Celebration',
  },
  {
    id: 'rsvp-blessing',
    index: 6,
    label: '07. RSVP & Blessings',
    shortTitle: 'RSVP',
    moodTitle: 'Uplifting Worship Finale',
  },
];

export const WEDDING_SLIDES = WEDDING_CHAPTERS;

export const WEDDING_ASSETS = {
  churchEntrance: '/src/assets/images/church_floral_entrance_1796540655682.jpg',
  bridePortrait: '/src/assets/images/bride_portrait_1796540656560.jpg',
  groomPortrait: '/src/assets/images/groom_portrait_1796540657403.jpg',
  coupleEngagement: '/src/assets/images/couple_engagement_1796540657635.jpg',
  receptionBallroom: '/src/assets/images/reception_ballroom_1796540657320.jpg',
} as const;

export const DEFAULT_WEDDING_PROFILE: WeddingProfileConfig = {
  brideFullName: 'Hannah Grace Miller',
  brideParents: 'Mr. Samuel & Mrs. Eleanor Miller',
  groomFullName: 'Daniel Thomas Bennett',
  groomParents: 'Dr. Arthur & Mrs. Clara Bennett',
  weddingDateDisplay: 'Saturday, December 19, 2026',
  rsvpDeadline: 'November 25, 2026',
  ceremonyVenue: 'Cathedral of St. Jude & All Saints',
  ceremonyAddress: '14 Cathedral Close, Abbey Quarter, London SW1P 3PA',
  ceremonyTime: '2:00 PM — Doors open at 1:30 PM',
  receptionVenue: 'The Beaumont Conservatory Ballroom',
  receptionAddress: '82 Royal Pavilion Gardens, Mayfair, London W1K 6TF',
  receptionTime: '5:30 PM — Cocktails, Dinner & First Dance',
};

export const WEDDING_COUPLE = {
  monogram: 'H & D',
  bride: {
    fullName: DEFAULT_WEDDING_PROFILE.brideFullName,
    firstName: 'Hannah',
    parents: `Daughter of ${DEFAULT_WEDDING_PROFILE.brideParents}`,
    hometown: 'St. Albans, Hertfordshire',
    bio: 'A classical cellist and architectural conservationist who believes every enduring space—and every marriage—is built on grace, patience, and quiet light.',
  },
  groom: {
    fullName: DEFAULT_WEDDING_PROFILE.groomFullName,
    firstName: 'Daniel',
    parents: `Son of ${DEFAULT_WEDDING_PROFILE.groomParents}`,
    hometown: 'Bath, Somerset',
    bio: 'A structural engineer and Sunday choir tenor whose steadfast warmth turns ordinary mornings into treasured memories.',
  },
  weddingDateDisplay: DEFAULT_WEDDING_PROFILE.weddingDateDisplay,
  rsvpDeadline: DEFAULT_WEDDING_PROFILE.rsvpDeadline,
  scriptureOpening: {
    text: 'Therefore what God has joined together, let no one separate.',
    reference: 'Matthew 19:6',
  },
  scriptureStory: {
    text: 'A cord of three strands is not quickly broken.',
    reference: 'Ecclesiastes 4:12',
  },
  scriptureFinale: {
    text: 'Love is patient, love is kind. It always protects, always trusts, always hopes, always perseveres.',
    reference: '1 Corinthians 13:4–7',
  },
};

export interface StoryMilestone {
  year: string;
  title: string;
  location: string;
  summary: string;
  detail: string;
}

export const STORY_MILESTONES: StoryMilestone[] = [
  {
    year: 'Autumn 2022',
    title: 'First Meeting After Evensong',
    location: 'Christ Church Cloister',
    summary: 'Shared hymnals and a lingering conversation beneath the stone arches after Sunday evening choir.',
    detail: 'What began as a brief thank-you over sheet music turned into two hours of coffee, laughter, and discovering a shared love for sacred architecture.',
  },
  {
    year: 'Spring 2024',
    title: 'Walks Along the Avon',
    location: 'Bath Abbey Gardens',
    summary: 'Two years of cross-country train rides, Sunday parish dinners, and praying together for the road ahead.',
    detail: 'Through seasons of career milestones and family celebrations, our families grew close around long Sunday tables.',
  },
  {
    year: 'May 2026',
    title: 'The Proposal at Dawn',
    location: 'St. Jude’s Stone Steps',
    summary: 'With white garden roses and both families waiting inside the chapel, Daniel knelt on the sunlit steps.',
    detail: 'Followed by a blessing prayer from Pastor Nathaniel Reed and champagne toasts in the church courtyard.',
  },
];

export interface EventDetail {
  key: 'ceremony' | 'reception';
  title: string;
  subtitle: string;
  venueName: string;
  address: string;
  dateLabel: string;
  timeLabel: string;
  dressCode: string;
  highlights: string[];
  notes: string;
  mapQuery: string;
  startIso: string;
  endIso: string;
}

export function buildWeddingEvents(profile: WeddingProfileConfig): Record<'ceremony' | 'reception', EventDetail> {
  return {
    ceremony: {
      key: 'ceremony',
      title: 'Holy Matrimony & Nuptial Mass',
      subtitle: 'Sacred Sanctuary Service',
      venueName: profile.ceremonyVenue,
      address: profile.ceremonyAddress,
      dateLabel: profile.weddingDateDisplay,
      timeLabel: profile.ceremonyTime,
      dressCode: 'Church Formal · Ivory, Champagne & Classic Black Tie',
      highlights: [
        '1:30 PM · Organ Prelude & Guest Seating',
        '2:00 PM · Bridal Processional & Opening Hymn',
        '2:35 PM · Exchange of Vows & Blessing of Rings',
        '3:15 PM · Recessional & Rose Petal Send-Off',
      ],
      notes: 'Kindly silence mobile devices inside the sanctuary. Reserved seating is arranged for elder family members near the front nave.',
      mapQuery: `${profile.ceremonyVenue}, ${profile.ceremonyAddress}`,
      startIso: '20261219T140000',
      endIso: '20261219T153000',
    },
    reception: {
      key: 'reception',
      title: 'Champagne Reception & Candlelit Dinner',
      subtitle: 'Evening Banquet Celebration',
      venueName: profile.receptionVenue,
      address: profile.receptionAddress,
      dateLabel: profile.weddingDateDisplay,
      timeLabel: profile.receptionTime,
      dressCode: 'Black Tie Optional · Champagne Gold & Evening Attire',
      highlights: [
        '5:30 PM · Garden Terrace Welcome & String Quartet',
        '6:30 PM · Grand Entrance & Champagne Toast',
        '7:00 PM · Four-Course Candlelit Banquet Dinner',
        '8:45 PM · First Dance & Evening Celebration',
      ],
      notes: 'Complimentary valet parking is available at the Pavilion Gate. Please share any dietary preferences when submitting your RSVP.',
      mapQuery: `${profile.receptionVenue}, ${profile.receptionAddress}`,
      startIso: '20261219T173000',
      endIso: '20261219T230000',
    },
  };
}

export const WEDDING_EVENTS = buildWeddingEvents(DEFAULT_WEDDING_PROFILE);

export function downloadEventCalendar(event: EventDetail, coupleLabel = 'Hannah & Daniel'): void {
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Eternal Promise//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${event.key}-eternal-promise-2026@eternalpromise.wedding`,
    `DTSTAMP:20261205T120000Z`,
    `DTSTART:${event.startIso}`,
    `DTEND:${event.endIso}`,
    `SUMMARY:${coupleLabel} — ${event.title}`,
    `LOCATION:${event.venueName}, ${event.address}`,
    `DESCRIPTION:${event.subtitle}. Dress code: ${event.dressCode}.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `wedding-${event.key}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
