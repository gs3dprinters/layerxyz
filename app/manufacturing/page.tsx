import type { Metadata } from 'next';
import ManufacturingClient from './ManufacturingClient';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Industrial 3D Printing and Bulk Manufacturing in Coimbatore',
  description:
    'Bulk and industrial 3D printing in Coimbatore from ₹5 per gram. Housings, brackets, jigs and prototypes in PLA+, PETG and ABS, with CAD design and reverse engineering.',
  path: '/manufacturing',
});

export default function ManufacturingPage() {
  return <ManufacturingClient />;
}
