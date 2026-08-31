import { NextResponse } from 'next/server';
import {
  createClient,
  createPrivilegedClient,
  getUser,
  isAdmin,
} from '@/lib/supabase/server';
import { AUDIO_TYPES, MAX_AUDIO_BYTES, sniffAudio, storeAudio } from '@/lib/audio';

export const runtime = 'nodejs';

/**
 * Accepts one audio file.
 *
 * Two callers, two rules. A couple uploads a track for an invitation they
 * own. An admin adds one to the shared library, which every couple can then
 * choose from — so that path is staff-only.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ error: 'Not configured.' }, { status: 503 });

  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Invalid upload.' }, { status: 400 });

  const file = form.get('file');
  const target = String(form.get('target') ?? 'invitation'); // 'invitation' | 'library'
  const invitationId = String(form.get('invitationId') ?? '');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file received.' }, { status: 400 });
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: 'That file is over 10 MB.' }, { status: 413 });
  }
  if (file.type && !AUDIO_TYPES[file.type]) {
    return NextResponse.json(
      { error: 'Please upload an MP3, M4A, OGG or WAV file.' },
      { status: 415 },
    );
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const format = sniffAudio(buf);
  if (!format) {
    // The declared type said audio; the bytes disagree.
    return NextResponse.json({ error: 'That file is not audio we can play.' }, { status: 415 });
  }

  const staff = await isAdmin();

  if (target === 'library') {
    if (!staff) return NextResponse.json({ error: 'Not permitted.' }, { status: 403 });

    const title = String(form.get('title') ?? '').trim().slice(0, 120);
    const credit = String(form.get('credit') ?? '').trim().slice(0, 160) || null;
    const mood = String(form.get('mood') ?? '').trim().slice(0, 40) || null;
    const collection = String(form.get('collection') ?? '').trim().slice(0, 40) || null;
    const duration = Math.max(0, Math.round(Number(form.get('duration') ?? 0)) || 0);

    if (!title) return NextResponse.json({ error: 'Give the track a title.' }, { status: 400 });

    try {
      const stored = await storeAudio('library', buf, format, title);
      const db = await createPrivilegedClient();
      if (!db) return NextResponse.json({ error: 'Not configured.' }, { status: 503 });

      const { error } = await db.from('music_tracks').insert({
        title,
        credit,
        url: stored.url,
        duration,
        mood,
        collection,
        is_active: true,
        sort_order: 0,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      return NextResponse.json({ ok: true, url: stored.url, bytes: stored.bytes });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Upload failed.' },
        { status: 500 },
      );
    }
  }

  // --- a couple's own track ------------------------------------------------
  const { data } = await supabase
    .from('invitations')
    .select('user_id')
    .eq('id', invitationId)
    .single();

  const owner = (data as { user_id: string } | null)?.user_id;
  if (!owner || (owner !== user.id && !staff)) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  try {
    const stored = await storeAudio(invitationId, buf, format, file.name || 'track');
    return NextResponse.json({
      ok: true,
      url: stored.url,
      bytes: stored.bytes,
      format: stored.format,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed.' },
      { status: 500 },
    );
  }
}
