import type { Metadata } from 'next';
import InstantQuoteClient from './InstantQuoteClient';
import { STUDIO_INFO } from '@/lib/config';
import { describeRates } from '@/lib/print-price';

export const metadata: Metadata = {
  title: 'Instant 3D Printing Price from Your STL, 3MF or OBJ',
  description: `Add your 3D model and see its 3D printing price straight away: ${describeRates()}. Choose strength, size and quantity, then order on WhatsApp.`,
  alternates: {
    canonical: `${STUDIO_INFO.siteUrl}/instant-quote`,
  },
};

export default function InstantQuotePage() {
  return <InstantQuoteClient />;
}
