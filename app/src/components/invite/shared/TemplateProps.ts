import type { InviteContent, RsvpRow } from '@/lib/types';

/** Every invitation template receives exactly this. */
export interface TemplateProps {
  content: InviteContent;
  /** Present on published invitations; absent on template previews. */
  invitationId?: string;
  /** Set when the guest arrived through a segment link, so the RSVP records it. */
  groupId?: string;
  /** Absolute URL used by the share control. */
  shareUrl: string;
  backHref: string;
  backLabel: string;
  /** Ribbon shown only on template previews. */
  previewLabel?: string;
  /** Published invitation slug — builds the calendar download link. */
  inviteSlug?: string;
  /** Template slug, when this is a preview. */
  previewSlug?: string;
  /** Blessings the couple approved for the wishes wall. */
  wishes?: Pick<RsvpRow, 'id' | 'name' | 'message'>[];
}
