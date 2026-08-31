'use client';

import { useState, useTransition } from 'react';
import { Icon } from '@/components/Icons';
import { setEnquiryNotes, setEnquiryStatus } from '@/lib/actions/enquiries';
import type { EnquiryRow as Enquiry, EnquiryStatus } from '@/lib/types';

const STATUSES: [EnquiryStatus, string][] = [
  ['new', 'New'],
  ['contacted', 'Contacted'],
  ['won', 'Won'],
  ['lost', 'Lost'],
];

const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, '');
  return d.length === 10 ? '91' + d : d;
};

export function EnquiryRow({ enquiry }: { enquiry: Enquiry }) {
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [notes, setNotes] = useState(enquiry.notes ?? '');
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  const changeStatus = (next: EnquiryStatus) => {
    setStatus(next);
    start(() => {
      void setEnquiryStatus(enquiry.id, next);
    });
  };

  const saveNotes = () =>
    start(async () => {
      await setEnquiryNotes(enquiry.id, notes);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });

  const when = new Date(enquiry.created_at).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <>
      <tr>
        <td className="table__strong">
          {enquiry.name}
          {enquiry.message && (
            <button
              type="button"
              className="enq__more"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
            >
              {open ? 'less' : 'more'}
            </button>
          )}
        </td>
        <td>
          <a href={`https://wa.me/${waNumber(enquiry.phone)}`} target="_blank" rel="noopener noreferrer">
            {enquiry.phone}
          </a>
        </td>
        <td className="table__muted">
          {enquiry.email ? <a href={`mailto:${enquiry.email}`}>{enquiry.email}</a> : '—'}
        </td>
        <td className="table__muted">{enquiry.wedding_date || '—'}</td>
        <td className="table__muted">{enquiry.template || '—'}</td>
        <td className="table__muted">{enquiry.plan || '—'}</td>
        <td>
          <select
            className="enq__status"
            value={status}
            onChange={(e) => changeStatus(e.target.value as EnquiryStatus)}
            disabled={pending}
            data-status={status}
            aria-label={`Status for ${enquiry.name}`}
          >
            {STATUSES.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </td>
        <td className="table__muted">{when}</td>
      </tr>

      {open && (
        <tr>
          <td colSpan={8} className="enq__panel">
            {enquiry.message && <p className="enq__msg">{enquiry.message}</p>}
            <label className="enq__label" htmlFor={`notes-${enquiry.id}`}>
              Follow-up notes
            </label>
            <textarea
              id={`notes-${enquiry.id}`}
              className="enq__notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Called on Tuesday, sending a Royal Lotus draft…"
            />
            <div className="row-actions" style={{ marginTop: 'var(--sp-2)' }}>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={saveNotes}
                disabled={pending}
              >
                <Icon name="i-check" width={14} height={14} />
                {saved ? 'Saved' : 'Save notes'}
              </button>
              {enquiry.source && <span className="table__muted">from {enquiry.source}</span>}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
