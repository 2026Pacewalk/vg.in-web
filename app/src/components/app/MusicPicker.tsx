'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/Icons';
import type { MusicTrackRow } from '@/lib/types';

interface Props {
  invitationId: string;
  library: MusicTrackRow[];
  url?: string;
  title?: string;
  onChange: (music: { musicUrl?: string; musicTitle?: string }) => void;
}

const mmss = (s: number) =>
  s > 0 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '';

export function MusicPicker({ invitationId, library, url, title, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  // Grouped so a couple meets their own tradition first rather than
  // scrolling every community's music. Order follows the library.
  const groups = useMemo(() => {
    const by = new Map<string, MusicTrackRow[]>();
    for (const t of library) {
      const key = t.collection?.trim() || 'More music';
      if (!by.has(key)) by.set(key, []);
      by.get(key)!.push(t);
    }
    return [...by.entries()];
  }, [library]);

  // Never leave a preview playing when the picker unmounts or the track
  // changes — a hidden looping track is maddening to hunt down.
  useEffect(() => () => audio.current?.pause(), []);

  const preview = (src: string) => {
    const el = audio.current;
    if (!el) return;
    if (playing === src) {
      el.pause();
      setPlaying(null);
      return;
    }
    el.src = src;
    el.volume = 0.5;
    void el.play().then(
      () => setPlaying(src),
      () => setError('Could not play that track.'),
    );
  };

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);

    // The browser knows the duration; the server has no decoder.
    const body = new FormData();
    body.append('file', file);
    body.append('target', 'invitation');
    body.append('invitationId', invitationId);

    try {
      const res = await fetch('/api/upload-audio', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Upload failed.');
      onChange({ musicUrl: data.url, musicTitle: file.name.replace(/\.[^.]+$/, '') });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const isDefault = !url;

  return (
    <div className="music">
      <audio ref={audio} onEnded={() => setPlaying(null)} hidden />

      <ul className="music__list">
        <li>
          <button
            type="button"
            className="music__row"
            aria-pressed={isDefault}
            onClick={() => onChange({ musicUrl: undefined, musicTitle: undefined })}
          >
            <span className="music__tick">{isDefault && <Icon name="i-check" width={13} height={13} />}</span>
            <span className="music__meta">
              <strong>Tanpura drone</strong>
              <span>Included with every invitation · no licence to clear</span>
            </span>
          </button>
        </li>

        {groups.map(([collection, tracks]) => (
          <li key={collection} className="music__group">
            <p className="music__groupname">{collection}</p>
            <ul className="music__list">
              {tracks.map((t) => {
                const on = url === t.url;
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      className="music__row"
                      aria-pressed={on}
                      onClick={() => onChange({ musicUrl: t.url, musicTitle: t.title })}
                    >
                      <span className="music__tick">{on && <Icon name="i-check" width={13} height={13} />}</span>
                      <span className="music__meta">
                        <strong>{t.title}</strong>
                        <span>
                          {[t.credit, t.mood, mmss(t.duration)].filter(Boolean).join(' · ') || 'From the library'}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="music__play"
                      onClick={() => preview(t.url)}
                      aria-label={playing === t.url ? `Stop ${t.title}` : `Preview ${t.title}`}
                    >
                      <Icon name={playing === t.url ? 'i-pause' : 'i-play'} width={13} height={13} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}

        {url && !library.some((t) => t.url === url) && (
          <li>
            <button type="button" className="music__row" aria-pressed>
              <span className="music__tick"><Icon name="i-check" width={13} height={13} /></span>
              <span className="music__meta">
                <strong>{title || 'Your track'}</strong>
                <span>Uploaded by you</span>
              </span>
            </button>
            <button
              type="button"
              className="music__play"
              onClick={() => preview(url)}
              aria-label={playing === url ? 'Stop your track' : 'Preview your track'}
            >
              <Icon name={playing === url ? 'i-pause' : 'i-play'} width={13} height={13} />
            </button>
          </li>
        )}
      </ul>

      <div className="row-actions" style={{ marginTop: 'var(--sp-3)' }}>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => input.current?.click()}
          disabled={busy}
        >
          <Icon name="i-music" width={14} height={14} />
          {busy ? 'Uploading…' : 'Upload your own'}
        </button>
      </div>

      <input
        ref={input}
        type="file"
        accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,audio/wav"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
          e.target.value = '';
        }}
      />

      {error ? (
        <p className="photo__msg photo__msg--bad">{error}</p>
      ) : (
        <p className="photo__msg">
          MP3, M4A, OGG or WAV, up to 10 MB. Music never plays on its own — a
          guest hears it only after they open the invitation.
        </p>
      )}
    </div>
  );
}
