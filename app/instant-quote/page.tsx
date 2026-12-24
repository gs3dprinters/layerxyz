import type { Metadata } from 'next';
import InstantQuoteClient from './InstantQuoteClient';
import { INSTANT_QUOTE, STUDIO_INFO } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Instant 3D Printing Price from Your STL, 3MF or OBJ',
  description: `Add your 3D model and see its 3D printing price straight away, at ₹${INSTANT_QUOTE.ratePerGram} per gram. Choose material, strength, size and quantity, then order on WhatsApp.`,
  alternates: {
    canonical: `${STUDIO_INFO.siteUrl}/instant-quote`,
  },
};

export default function InstantQuotePage() {
  return <InstantQuoteClient />;
}
