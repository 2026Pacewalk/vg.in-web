import type { Metadata } from 'next';
import { Icon } from '@/components/Icons';
import { MusicLibrary } from '@/components/app/MusicLibrary';
import { createPrivilegedClient, isAdmin } from '@/lib/supabase/server';
import type { MusicTrackRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Music library' };

export default async function AdminMusicPage() {
  // The privileged client is needed to see retired tracks, which the couples'
  // view hides — so staff status is re-established here rather than assumed.
  const staff = await isAdmin();
  const db = staff ? await createPrivilegedClient() : null;

  const { data } = db
    ? await db.from('music_tracks').select('*').order('sort_order', { ascending: true })
    : { data: null };

  const tracks = (data ?? []) as MusicTrackRow[];
  const live = tracks.filter((t) => t.is_active).length;

  return (
    <>
      <div className="app-head">
        <div>
          <h1>Music library</h1>
          <p>Tracks every couple can choose as the background music for their invitation.</p>
        </div>
      </div>

      <div className="stats" style={{ marginBottom: 'var(--sp-4)' }}>
        <div className="stat">
          <span className="stat__label"><Icon name="i-music" />Tracks</span>
          <span className="stat__value">{tracks.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label"><Icon name="i-check" />In the chooser</span>
          <span className="stat__value">{live}</span>
          <span className="stat__hint">Switched-off tracks keep playing where already chosen</span>
        </div>
      </div>

      <MusicLibrary tracks={tracks} />
    </>
  );
}
