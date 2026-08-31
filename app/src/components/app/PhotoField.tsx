'use client';

import { useRef, useState } from 'react';
import { Icon } from '@/components/Icons';

interface Props {
  invitationId: string;
  slot: number;
  value: string | null;
  onChange: (url: string | null) => void;
}

const kb = (n: number) => `${Math.round(n / 1024)} KB`;

/**
 * One gallery tile: drop a photo, pick one, or paste a URL.
 *
 * The upload happens immediately rather than on save, so the couple sees the
 * cropped result straight away — an invitation is judged on its photographs,
 * and finding out at publish time that a face got cropped out is too late.
 */
export function PhotoField({ invitationId, slot, value, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    setNote(null);

    const body = new FormData();
    body.append('file', file);
    body.append('invitationId', invitationId);
    body.append('slot', String(slot));

    try {
      const res = await fetch('/api/upload', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Upload failed.');
      onChange(data.url);
      setNote(`${kb(data.was)} → ${kb(data.bytes)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const pick = (files: FileList | null) => {
    const file = files?.[0];
    if (file) void upload(file);
  };

  return (
    <div className="photo">
      <div
        className={`photo__drop${over ? ' is-over' : ''}${busy ? ' is-busy' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          pick(e.dataTransfer.files);
        }}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary user URLs
          <img src={value} alt="" className="photo__img" />
        ) : (
          <span className="photo__empty">
            <Icon name="i-image" width={20} height={20} />
          </span>
        )}

        {busy && <span className="photo__busy">Uploading…</span>}
      </div>

      <div className="photo__side">
        <div className="row-actions">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => input.current?.click()}
            disabled={busy}
          >
            {value ? 'Replace' : 'Upload photo'}
          </button>
          {value && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                onChange(null);
                setNote(null);
              }}
              disabled={busy}
            >
              Remove
            </button>
          )}
        </div>

        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
          hidden
          onChange={(e) => {
            pick(e.target.files);
            e.target.value = ''; // let the same file be chosen twice
          }}
        />

        <input
          className="photo__url"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value.trim() || null)}
          placeholder="…or paste an image URL"
        />

        {error ? (
          <p className="photo__msg photo__msg--bad">{error}</p>
        ) : note ? (
          <p className="photo__msg">Resized and optimised · {note}</p>
        ) : (
          <p className="photo__msg">Drag a photo here. Portrait works best.</p>
        )}
      </div>
    </div>
  );
}
