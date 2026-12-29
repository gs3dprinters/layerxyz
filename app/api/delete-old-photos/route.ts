import { del, list } from '@vercel/blob';
import { STATUE_PHOTO_FOLDER, STATUE_PHOTO_RETENTION_DAYS } from '@/lib/statue-photos';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Permanently deletes customers' statue photos once they pass the age promised in /privacy.
 * Vercel runs this every day (see vercel.json). Its schedule trigger keeps it off the public internet.
 */
export async function POST() {
  const cutoff = Date.now() - STATUE_PHOTO_RETENTION_DAYS * 24 * 60 * 60 * 1000;
  let cursor: string | undefined;
  let checked = 0;
  let deleted = 0;

  do {
    const page = await list({ prefix: STATUE_PHOTO_FOLDER, cursor });
    const expired = page.blobs.filter((blob) => new Date(blob.uploadedAt).getTime() <= cutoff);
    if (expired.length > 0) await del(expired.map((blob) => blob.url));
    checked += page.blobs.length;
    deleted += expired.length;
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  console.log(`Statue photo clean-up: ${checked} checked, ${deleted} deleted`);
  return Response.json({ checked, deleted });
}
