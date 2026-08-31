'use client';

import { useState, useTransition } from 'react';
import { setWishVisible } from '@/lib/actions/invitations';

/**
 * Puts one guest's message on the invitation, or takes it down.
 * Hidden is the default — an RSVP note is written to the couple, not to
 * everyone the link gets forwarded to.
 */
export function WishToggle({
  invitationId,
  rsvpId,
  initial,
}: {
  invitationId: string;
  rsvpId: string;
  initial: boolean;
}) {
  const [on, setOn] = useState(initial);
  const [pending, startTransition] = useTransition();

  return (
    <label className="toggle toggle--sm" title="Show this message on the invitation">
      <input
        type="checkbox"
        checked={on}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.checked;
          setOn(next);
          startTransition(async () => {
            const res = await setWishVisible(invitationId, rsvpId, next);
            if (!res.ok) setOn(!next); // put it back if the server refused
          });
        }}
      />
      <span className="toggle__track" />
      <span className="toggle__label">{on ? 'Shown' : 'Hidden'}</span>
    </label>
  );
}
