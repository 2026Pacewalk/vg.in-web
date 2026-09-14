'use client';

import { useState, useTransition } from 'react';
import { Icon } from '@/components/Icons';
import { createGroup, updateGroup, deleteGroup, setPasscode } from '@/lib/actions/invitations';
import type { EventItem, InviteGroupRow } from '@/lib/types';

interface Props {
  invitationId: string;
  inviteSlug: string;
  siteUrl: string;
  events: EventItem[];
  groups: InviteGroupRow[];
  /** RSVP counts keyed by group id, plus `__none` for the main link. */
  counts: Record<string, { responses: number; heads: number }>;
  passcode: string | null;
  /** False on plans without separate guest links — existing segments stay, new ones cannot be added. */
  canAddGroups?: boolean;
  /** False on plans without passcode protection — an existing passcode can still be removed. */
  canSetPasscode?: boolean;
}

function UpgradePrompt({ invitationId, children }: { invitationId: string; children: React.ReactNode }) {
  return (
    <div className="group-new">
      <p className="hint" style={{ marginBottom: 'var(--sp-2)' }}>{children}</p>
      <a className="btn btn--sm" href={`/dashboard/invites/${invitationId}#purchase`}>
        Upgrade to Royal
      </a>
    </div>
  );
}

export function GuestGroups({
  invitationId, inviteSlug, siteUrl, events, groups, counts, passcode,
  canAddGroups = true, canSetPasscode = true,
}: Props) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newEvents, setNewEvents] = useState<string[]>([]);
  const [code, setCode] = useState(passcode ?? '');

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, ok: string) =>
    startTransition(async () => {
      setError(null);
      setMessage(null);
      const res = await fn();
      if (res.ok) setMessage(ok);
      else setError(res.error ?? 'Something went wrong.');
    });

  const toggle = (list: string[], name: string) =>
    list.includes(name) ? list.filter((n) => n !== name) : [...list, name];

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Link copied.');
    } catch {
      setError('Could not copy — select the link and copy it manually.');
    }
  };

  const mainCount = counts.__none ?? { responses: 0, heads: 0 };

  return (
    <>
      {message && <p className="form-status" style={{ marginBottom: 'var(--sp-4)' }}>{message}</p>}
      {error && <p className="form-error" style={{ marginBottom: 'var(--sp-4)' }}>{error}</p>}

      {/* ---------------- Segments ---------------- */}
      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>Guest segments</h2>
            <p>
              Send the office one link and the family another. Each segment sees only the
              ceremonies you tick, and every RSVP records which link it came through.
            </p>
          </div>
        </div>

        {/* the ungrouped link always exists */}
        <div className="group-row">
          <div>
            <p className="group-row__name">
              Everyone <span className="badge badge--published">Main link</span>
            </p>
            <p className="group-row__events">All {events.length} ceremonies</p>
            <p className="group-row__link">{`${siteUrl}/i/${inviteSlug}`}</p>
          </div>
          <div className="group-row__stat">
            <strong>{mainCount.responses}</strong>
            <span>{mainCount.responses === 1 ? 'response' : 'responses'}</span>
          </div>
          <div className="row-actions">
            <button className="btn-icon" type="button" onClick={() => copy(`${siteUrl}/i/${inviteSlug}`)}>
              <Icon name="i-copy" />Copy
            </button>
          </div>
        </div>

        {groups.map((g) => {
          const url = `${siteUrl}/i/${inviteSlug}/${g.slug}`;
          const c = counts[g.id] ?? { responses: 0, heads: 0 };
          return (
            <div className="group-row" key={g.id}>
              <div>
                <p className="group-row__name">{g.name}</p>
                <p className="group-row__events">
                  {g.events.length === 0
                    ? `All ${events.length} ceremonies`
                    : g.events.join(' · ')}
                </p>
                <p className="group-row__link">{url}</p>
              </div>
              <div className="group-row__stat">
                <strong>{c.responses}</strong>
                <span>{c.responses === 1 ? 'response' : 'responses'}</span>
              </div>
              <div className="row-actions">
                <button className="btn-icon" type="button" onClick={() => copy(url)}>
                  <Icon name="i-copy" />Copy
                </button>
                <a className="btn-icon" href={`/i/${inviteSlug}/${g.slug}`} target="_blank" rel="noopener noreferrer">
                  <Icon name="i-eye" />Open
                </a>
                <button
                  className="btn-icon btn-icon--danger"
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => deleteGroup(invitationId, g.id), 'Segment removed.')}
                >
                  <Icon name="i-trash" />
                </button>
              </div>
            </div>
          );
        })}

        {/* ---- add ---- */}
        {!canAddGroups ? (
          <UpgradePrompt invitationId={invitationId}>
            {groups.length > 0
              ? 'Your existing segments keep working. Adding new ones is part of Royal — separate links per guest list, with a headcount for each.'
              : 'Separate links per guest list are part of Royal — send the office one link and the family another.'}
          </UpgradePrompt>
        ) : (
        <div className="group-new">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="group-name">New segment</label>
              <input
                id="group-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Office colleagues"
              />
            </div>
            <div className="field">
              <label>Ceremonies they are invited to</label>
              <div className="chip-row">
                {events.map((ev) => (
                  <label className="chip" key={ev.name}>
                    <input
                      type="checkbox"
                      checked={newEvents.includes(ev.name)}
                      onChange={() => setNewEvents((l) => toggle(l, ev.name))}
                    />
                    <span>{ev.name}</span>
                  </label>
                ))}
              </div>
              <p className="hint">Tick none to give this segment the full invitation.</p>
            </div>
          </div>
          <button
            className="btn btn--sm"
            type="button"
            disabled={pending || newName.trim().length < 2}
            onClick={() =>
              run(
                async () => {
                  const res = await createGroup(invitationId, newName, newEvents);
                  if (res.ok) { setNewName(''); setNewEvents([]); }
                  return res;
                },
                'Segment created.',
              )
            }
          >
            <Icon name="i-plus" width={14} height={14} />
            Add segment
          </button>
        </div>
        )}
      </section>

      {/* ---------------- Passcode ---------------- */}
      <section className="panel" style={{ maxWidth: 560 }}>
        <div className="panel__head">
          <div>
            <h2>Passcode</h2>
            <p>
              Optional. With one set, guests must type it before the invitation opens, and the
              link preview shows nothing about your wedding.
            </p>
          </div>
        </div>

        {!canSetPasscode ? (
          <>
            <UpgradePrompt invitationId={invitationId}>
              Passcode protection is part of Royal.
            </UpgradePrompt>
            {passcode && (
              <div className="row-actions" style={{ marginTop: 'var(--sp-3)' }}>
                <span className="badge badge--published" style={{ alignSelf: 'center' }}>
                  Currently protected
                </span>
                <button
                  className="btn btn--sm btn--ghost"
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => setPasscode(invitationId, ''), 'Passcode removed.')}
                >
                  Remove passcode
                </button>
              </div>
            )}
          </>
        ) : (
        <>
        <div className="field">
          <label htmlFor="passcode">Passcode</label>
          <input
            id="passcode"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Leave blank for no passcode"
            autoComplete="off"
          />
        </div>

        <div className="row-actions" style={{ marginTop: 'var(--sp-3)' }}>
          <button
            className="btn btn--sm"
            type="button"
            disabled={pending}
            onClick={() => run(() => setPasscode(invitationId, code), code.trim() ? 'Passcode set.' : 'Passcode removed.')}
          >
            {code.trim() ? 'Set passcode' : 'Remove passcode'}
          </button>
          {passcode && (
            <span className="badge badge--published" style={{ alignSelf: 'center' }}>
              Currently protected
            </span>
          )}
        </div>
        </>
        )}
      </section>
    </>
  );
}
