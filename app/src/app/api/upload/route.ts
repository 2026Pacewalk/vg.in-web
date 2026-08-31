import { NextResponse } from 'next/server';
import { createClient, getUser, isAdmin } from '@/lib/supabase/server';
import { processImage, storeImage, ACCEPTED, MAX_UPLOAD_BYTES } from '@/lib/storage';

export const runtime = 'nodejs';

/**
 * Accepts one gallery photograph for an invitation the caller owns.
 * Ownership is checked here rather than trusted from the client, because a
 * route handler is a public entry point.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Uploads are not configured.' }, { status: 503 });
  }

  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Invalid upload.' }, { status: 400 });

  const file = form.get('file');
  const invitationId = String(form.get('invitationId') ?? '');
  const slot = Number(form.get('slot') ?? 0);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file received.' }, { status: 400 });
  }
  if (!ACCEPTED.includes(file.type)) {
    return NextResponse.json(
      { error: 'Please upload a JPEG, PNG, WebP or HEIC image.' },
      { status: 415 },
    );
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: 'That image is over 12 MB.' }, { status: 413 });
  }

  const { data } = await supabase
    .from('invitations')
    .select('user_id')
    .eq('id', invitationId)
    .single();

  const owner = (data as { user_id: string } | null)?.user_id;
  const admin = await isAdmin();
  if (!owner || (owner !== user.id && !admin)) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  try {
    const processed = await processImage(file);
    const stored = await storeImage(user.id, invitationId, slot, processed);
    return NextResponse.json({
      ok: true,
      url: stored.url,
      bytes: stored.bytes,
      was: file.size,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not process that image.' },
      { status: 500 },
    );
  }
}
