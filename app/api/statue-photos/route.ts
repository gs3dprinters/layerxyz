import { randomBytes } from 'crypto';
import { put } from '@vercel/blob';
import { NextRequest, NextResponse } from 'next/server';
import { statuePhotoPathname } from '@/lib/statue-photos';

export const runtime = 'nodejs';

/** Vercel rejects request bodies above 4.5MB. The form shrinks photos well below this. */
const MAX_BYTES = 4 * 1024 * 1024;

function fail(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/** Saves one JPEG from the statue enquiry form and returns the link path that goes in the WhatsApp message. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    return fail('Photos can only be added from our website.', 403);
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return fail('Photo uploads are temporarily unavailable. Please attach photos directly on WhatsApp.', 503);
  }
  if (Number(request.headers.get('content-length')) > MAX_BYTES) {
    return fail('This photo is too large.', 413);
  }

  const photo = Buffer.from(await request.arrayBuffer());
  if (photo.length > MAX_BYTES) return fail('This photo is too large.', 413);
  const isJpeg = photo.length > 3 && photo[0] === 0xff && photo[1] === 0xd8 && photo[2] === 0xff;
  if (!isJpeg) return fail('This file is not a photo we can use.', 415);

  // 128 random bits: the link is the only key to the photo, so it must not be guessable
  const id = randomBytes(16).toString('base64url');
  try {
    await put(statuePhotoPathname(id), photo, { access: 'private', contentType: 'image/jpeg' });
  } catch (error) {
    console.error('Statue photo upload failed', error);
    return fail('The photo could not be saved.', 502);
  }
  return NextResponse.json({ path: `/photo/${id}` });
}
