import type { Metadata } from 'next';
import InstantQuoteClient from './InstantQuoteClient';
import { describeRates } from '@/lib/print-price';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: '3D Printing Price Calculator: Upload an STL, See the Cost',
  description: `Free 3D printing cost calculator. Add an STL, 3MF or OBJ file and see its weight and price: ${describeRates()}. No sign-up.`,
  path: '/instant-quote',
  image: '/images/og/3d-printing-cost.png',
});

export default function InstantQuotePage() {
  return <InstantQuoteClient />;
}
