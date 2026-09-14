'use client';

import type { InviteContent } from '@/lib/types';

interface Props {
  content: InviteContent;
  patch: (fields: Partial<InviteContent>) => void;
}

/**
 * Practical details guests ask about on WhatsApp: what to wear, where to stay,
 * how to get there, and whether to bring a gift. Each one is optional — a
 * blank field hides its card on the invitation.
 */
export function GuestInfoFields({ content, patch }: Props) {
  // Blank strings are stored as absent, so an emptied field hides its card.
  const clean = (v: string) => (v.trim() ? v : undefined);

  const setDress = (side: 'women' | 'men', value: string) => {
    const next = { ...content.dressCode, [side]: clean(value) };
    patch({ dressCode: next.women || next.men ? next : undefined });
  };

  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Guest information</h2>
        <p>Optional. Anything left blank simply does not appear.</p>
      </div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="dress-women">Dress code — women</label>
          <input
            id="dress-women"
            value={content.dressCode?.women ?? ''}
            onChange={(e) => setDress('women', e.target.value)}
            placeholder="Lehenga or saree in pastels"
          />
        </div>
        <div className="field">
          <label htmlFor="dress-men">Dress code — men</label>
          <input
            id="dress-men"
            value={content.dressCode?.men ?? ''}
            onChange={(e) => setDress('men', e.target.value)}
            placeholder="Sherwani or bandhgala"
          />
        </div>
        <div className="field span-2">
          <label htmlFor="stay">Where to stay</label>
          <textarea
            id="stay"
            value={content.stay ?? ''}
            onChange={(e) => patch({ stay: clean(e.target.value) })}
            placeholder="Rooms are held at the Lake Palace until 1 December — mention our names."
            style={{ minHeight: 76 }}
          />
        </div>
        <div className="field span-2">
          <label htmlFor="travelNote">Getting there</label>
          <textarea
            id="travelNote"
            value={content.travelNote ?? ''}
            onChange={(e) => patch({ travelNote: clean(e.target.value) })}
            placeholder="Shuttles leave the airport every hour on the 13th."
            style={{ minHeight: 76 }}
          />
        </div>
        <div className="field span-2">
          <label htmlFor="gifts">Gifts</label>
          <textarea
            id="gifts"
            value={content.gifts ?? ''}
            onChange={(e) => patch({ gifts: clean(e.target.value) })}
            placeholder="Your presence is the gift. If you insist, a blessing envelope is plenty."
            style={{ minHeight: 76 }}
          />
        </div>
      </div>
    </section>
  );
}
