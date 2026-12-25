import { get } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { isStatuePhotoId, statuePhotoPathname } from '@/lib/statue-photos';

export const runtime = 'nodejs';

/** Opens a customer's reference photo from the link in their WhatsApp message. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };

  const result = isStatuePhotoId(id) ? await get(statuePhotoPathname(id), { access: 'private' }) : null;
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
