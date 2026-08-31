import type { RsvpRow } from '@/lib/types';

/**
 * Blessings the couple has chosen to show. Rendered server-side from the
 * approved RSVP messages — nothing appears here without the couple ticking it.
 */
export function WishesWall({ wishes }: { wishes: Pick<RsvpRow, 'id' | 'name' | 'message'>[] }) {
  if (wishes.length === 0) return null;

  return (
    <div className="wishes">
      {wishes.map((w) => (
        <figure className="wishes__card" key={w.id}>
          <blockquote className="wishes__text">{w.message}</blockquote>
          <figcaption className="wishes__who">{w.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
