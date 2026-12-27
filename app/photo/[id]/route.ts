import { get } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { isStatuePhotoId, statuePhotoPathname } from '@/lib/statue-photos';

export const runtime = 'nodejs';

/** Opens a customer's reference photo from the link in their WhatsApp message. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };

  if (!isStatuePhotoId(id) || !process.env.BLOB_READ_WRITE_TOKEN) {
    return new NextResponse('Photo not found', { status: 404, headers });
  }

  let result: Awaited<ReturnType<typeof get>> | null = null;
  try {
    result = await get(statuePhotoPathname(id), { access: 'private' });
  } catch (error) {
    console.error('Statue photo fetch failed', error);
    return new NextResponse('Photo unavailable', { status: 503, headers });
  }
  if (result?.statusCode !== 200) {
    return new NextResponse('Photo not found', { status: 404, headers });
  }

  return new NextResponse(result.stream, {
    headers: {
      ...headers,
      'Content-Type': 'image/jpeg',
      'Content-Disposition': `inline; filename="statue-photo-${id.slice(0, 6)}.jpg"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-cache',
    },
  });
}
