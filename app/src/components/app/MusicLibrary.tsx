'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/Icons';
import { deleteTrack, setTrackActive, updateTrack } from '@/lib/actions/music';
import type { MusicTrackRow } from '@/lib/types';

const mmss = (s: number) =>
  s > 0 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '—';

/** Reads the duration in the browser, since the server has no audio decoder. */
function probeDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const el = new Audio();
    const done = (v: number) => {
      URL.revokeObjectURL(url);
      resolve(v);
    };
    el.onloadedmetadata = () => done(Number.isFinite(el.duration) ? el.duration : 0);
    el.onerror = () => done(0);
    el.src = url;
  });
}

export function MusicLibrary({ tracks }: { tracks: MusicTrackRow[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const audio = useRef<HTMLAudioElement>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const [title, setTitle] = useState('');
  const [credit, setCredit] = useState('');
  const [mood, setMood] = useState('');
  const [collection, setCollection] = useState('');

  const preview = (src: string) => {
    const el = audio.current;
    if (!el) return;
    if (playing === src) {
      el.pause();
      setPlaying(null);
      return;
    }
    el.src = src;
    el.volume = 0.6;
    void el.play().then(() => setPlaying(src), () => setError('Could not play that file.'));
  };

  const add = async (file: File) => {
    if (!title.trim()) {
      setError('Give the track a title first.');
      return;
    }
    setBusy(true);
    setError(null);

    const body = new FormData();
    body.append('file', file);
    body.append('target', 'library');
    body.append('title', title.trim());
    body.append('credit', credit.trim());
    body.append('mood', mood.trim());
    body.append('collection', collection.trim());
    body.append('duration', String(Math.round(await probeDuration(file))));

    try {
      const res = await fetch('/api/upload-audio', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Upload failed.');
      setTitle('');
      setCredit('');
      setMood('');
      setCollection('');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <audio ref={audio} onEnded={() => setPlaying(null)} hidden />

      <section className="panel">
        <div className="panel__head">
          <h2>Add a track</h2>
          <p>
            Everything here appears in every couple&rsquo;s music chooser. Only add
            what VideoGiri holds a licence for — a wedding invitation is a
            published work.
          </p>
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="m-title">Title</label>
            <input id="m-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Shehnai Bhairavi" />
          </div>
          <div className="field">
            <label htmlFor="m-credit">Credit</label>
            <input id="m-credit" value={credit} onChange={(e) => setCredit(e.target.value)} placeholder="Composer or source" />
          </div>
          <div className="field">
            <label htmlFor="m-collection">Collection</label>
            <input
              id="m-collection"
              value={collection}
              onChange={(e) => setCollection(e.target.value)}
              placeholder="Hindu, Punjabi, Muslim, South Indian…"
              list="m-collections"
            />
            <datalist id="m-collections">
              {[...new Set(tracks.map((t) => t.collection).filter(Boolean))].map((c) => (
                <option key={c as string} value={c as string} />
              ))}
            </datalist>
          </div>
          <div className="field">
            <label htmlFor="m-mood">Mood</label>
            <input id="m-mood" value={mood} onChange={(e) => setMood(e.target.value)} placeholder="Devotional, Sangeet, Calm…" />
          </div>
        </div>
        <div className="row-actions" style={{ marginTop: 'var(--sp-3)' }}>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => input.current?.click()}
            disabled={busy}
          >
            <Icon name="i-music" width={14} height={14} />
            {busy ? 'Uploading…' : 'Choose a file and upload'}
          </button>
        </div>
        <input
          ref={input}
          type="file"
          accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,audio/wav"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void add(f);
            e.target.value = '';
          }}
        />
        {error ? (
          <p className="photo__msg photo__msg--bad">{error}</p>
        ) : (
          <p className="photo__msg">MP3, M4A, OGG or WAV, up to 10 MB.</p>
        )}
      </section>

      <section className="panel">
        {tracks.length === 0 ? (
          <div className="empty">
            <Icon name="i-music" />
            <h3>The library is empty</h3>
            <p>Add a track above and every couple will be able to choose it.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th></th>
                  <th>Title</th>
                  <th>Credit</th>
                  <th>Collection</th>
                  <th>Mood</th>
                  <th>Length</th>
                  <th>In the chooser</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {tracks.map((t) => (
                  <tr key={t.id} className={t.is_active ? undefined : 'music-row--off'}>
                    <td>
                      <button
                        type="button"
                        className="music__play"
                        onClick={() => preview(t.url)}
                        aria-label={playing === t.url ? `Stop ${t.title}` : `Preview ${t.title}`}
                      >
                        <Icon name={playing === t.url ? 'i-pause' : 'i-play'} width={13} height={13} />
                      </button>
                    </td>
                    <td className="table__strong">
                      <input
                        className="enq__notes"
                        defaultValue={t.title}
                        onBlur={(e) => {
                          if (e.target.value !== t.title) {
                            start(() => { void updateTrack(t.id, { title: e.target.value }); });
                          }
                        }}
                      />
                    </td>
                    <td className="table__muted">{t.credit || '—'}</td>
                    <td className="table__muted">{t.collection || '—'}</td>
                    <td className="table__muted">{t.mood || '—'}</td>
                    <td className="table__muted">{mmss(t.duration)}</td>
                    <td>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          defaultChecked={t.is_active}
                          disabled={pending}
                          onChange={(e) => {
                            const on = e.target.checked;
                            start(() => { void setTrackActive(t.id, on); });
                          }}
                        />
                        <span className="toggle__track" />
                      </label>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-icon btn-icon--danger"
                        aria-label={`Delete ${t.title}`}
                        onClick={() => {
                          const ok = window.confirm(
                            `Delete "${t.title}" permanently?\n\n` +
                              'Any invitation already using it will fall silent. ' +
                              'To take it out of the chooser without breaking those, ' +
                              'switch it off instead.',
                          );
                          if (ok) start(() => { void deleteTrack(t.id); });
                        }}
                      >
                        <Icon name="i-trash" width={14} height={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
