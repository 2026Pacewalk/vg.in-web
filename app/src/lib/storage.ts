import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { createClient } from '@/lib/supabase/server';
import { useLocalDb } from '@/lib/supabase/config';

export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // generous; we shrink it anyway
export const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic'];

/** Gallery tiles are 4:5, so store a little larger and let object-fit crop. */
const OUT_W = 1000;
const OUT_H = 1333;

/**
 * Normalises whatever the couple uploaded — a 6 MB phone photo, usually — into
 * a ~120 KB WebP. This is not an optimisation nicety: these invitations are
 * opened on Indian mobile data, and six untouched phone photos would make the
 * page unusable.
 */
export async function processImage(file: File): Promise<Buffer> {
  const input = Buffer.from(await file.arrayBuffer());
  return sharp(input)
    .rotate() // honour EXIF orientation before resizing
    .resize(OUT_W, OUT_H, { fit: 'cover', position: 'attention' })
    .webp({ quality: 82 })
    .toBuffer();
}

export interface StoredImage {
  url: string;
  bytes: number;
}

/**
 * Writes a processed image and returns the URL to store in the invitation.
 * Local development writes into public/uploads; production uses the Supabase
 * storage bucket created by schema.sql.
 */
export async function storeImage(
  userId: string,
  invitationId: string,
  slot: number,
  data: Buffer,
): Promise<StoredImage> {
  const name = `${slot}-${Date.now()}.webp`;

  if (useLocalDb) {
    const dir = path.join(process.cwd(), 'public', 'uploads', invitationId);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), data);
    return { url: `/uploads/${invitationId}/${name}`, bytes: data.length };
  }

  const supabase = await createClient();
  if (!supabase) throw new Error('Storage is not configured.');

  // The storage policy only permits writing inside a folder named after the
  // user's own id, so that prefix is required.
  const key = `${userId}/${invitationId}/${name}`;

  const { error } = await supabase.storage
    .from('invite-photos')
    .upload(key, data, { contentType: 'image/webp', upsert: true });

  if (error) throw new Error(error.message);

  const { data: pub } = supabase.storage.from('invite-photos').getPublicUrl(key);
  return { url: pub.publicUrl, bytes: data.length };
}
