import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@/lib/supabase/server';
import { useLocalDb } from '@/lib/supabase/config';

export const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // ~10 minutes of 128kbps mp3

export const AUDIO_TYPES: Record<string, string> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'm4a',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/webm': 'weba',
};

/**
 * Does this actually look like audio?
 *
 * The browser-declared MIME type is chosen by the uploader, so it is a hint,
 * not evidence. Checking the container's own signature stops a renamed file
 * being served to guests as music.
 */
export function sniffAudio(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  const ascii = (a: number, b: number) => buf.subarray(a, b).toString('ascii');

  if (ascii(0, 3) === 'ID3') return 'mp3';
  // MPEG frame sync: 11 set bits.
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return 'mp3';
  if (ascii(0, 4) === 'OggS') return 'ogg';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WAVE') return 'wav';
  if (ascii(4, 8) === 'ftyp') return 'm4a';
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'weba';
  if (ascii(0, 4) === 'fLaC') return 'flac';
  return null;
}

export interface StoredAudio {
  url: string;
  bytes: number;
  format: string;
}

/**
 * Writes an audio file. `scope` separates the curated library from a couple's
 * own upload, so an admin clearing the library cannot touch a live invitation.
 */
export async function storeAudio(
  scope: 'library' | string,
  data: Buffer,
  format: string,
  basename: string,
): Promise<StoredAudio> {
  const safe =
    basename
      .toLowerCase()
      .replace(/\.[a-z0-9]+$/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'track';

  const name = `${safe}-${Date.now()}.${format}`;

  if (useLocalDb) {
    const dir = path.join(process.cwd(), 'public', 'uploads', 'audio', scope);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), data);
    return { url: `/uploads/audio/${scope}/${name}`, bytes: data.length, format };
  }

  const supabase = await createClient();
  if (!supabase) throw new Error('Storage is not configured.');

  const key = `${scope}/${name}`;
  const { error } = await supabase.storage
    .from('invite-audio')
    .upload(key, data, { contentType: `audio/${format === 'mp3' ? 'mpeg' : format}`, upsert: false });

  if (error) throw new Error(error.message);

  const { data: pub } = supabase.storage.from('invite-audio').getPublicUrl(key);
  return { url: pub.publicUrl, bytes: data.length, format };
}
