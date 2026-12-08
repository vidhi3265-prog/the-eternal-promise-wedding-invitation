export type WeddingEventKey = 'ceremony' | 'reception';

export interface RsvpSubmission {
  guestName: string;
  contact: string;
  attending: boolean;
  guestsCount: number;
  events: WeddingEventKey[];
  dietaryNotes: string;
  message: string;
  inviteSlug?: string;
}

export interface RsvpRecord {
  id: number;
  guestName: string;
  contact: string;
  attending: boolean;
  guestsCount: number;
  events: WeddingEventKey[];
  dietaryNotes: string;
  message: string;
  inviteSlug: string;
  createdAt: string;
}

export interface RsvpStats {
  totalResponses: number;
  attendingResponses: number;
  declinedResponses: number;
  totalConfirmedGuests: number;
  ceremonyGuests: number;
  receptionGuests: number;
}

export interface AdminStatusResponse {
  configured: boolean;
  source: 'env' | 'database' | 'none';
}

export interface SlideDefinition {
  id: string;
  index: number;
  label: string;
  shortTitle: string;
  moodTitle: string;
}

export interface WeddingProfileConfig {
  brideFullName: string;
  brideParents: string;
  groomFullName: string;
  groomParents: string;
  weddingDateDisplay: string;
  rsvpDeadline: string;
  ceremonyVenue: string;
  ceremonyAddress: string;
  ceremonyTime: string;
  receptionVenue: string;
  receptionAddress: string;
  receptionTime: string;
}

export interface PublicBlessing {
  id: number;
  guestName: string;
  message: string;
  createdAt: string;
}


