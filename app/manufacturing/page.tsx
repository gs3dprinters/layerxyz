import type { Metadata } from 'next';
import ManufacturingClient from './ManufacturingClient';

export const metadata: Metadata = {
  title: 'Industrial 3D Printing & Bulk Manufacturing Services | India',
  description:
    'Your manufacturing partner from CAD to reality. Bulk FDM 3D printing starting at ₹5/gram, CAD modelling, reverse engineering, rapid prototyping, and custom components in PLA, PLA+, PETG & ABS.',
  keywords: [
    'Industrial 3D printing India',
    'Bulk 3D printing Coimbatore',
    '3D printing starting at 5 rupees per gram',
    'CAD modelling and reverse engineering India',
    'Rapid prototyping services Tamil Nadu',
    'Functional PETG 3D printing',
  ],
  alternates: {
    canonical: 'https://layerxyz.vercel.app/manufacturing',
  },
  openGraph: {
    title: 'Your Manufacturing Partner, From CAD to Reality | LAYER XYZ',
    description:
      'Bulk FDM 3D printing, industrial components, CAD modelling, and rapid prototyping starting at ₹5/gram.',
    url: 'https://layerxyz.vercel.app/manufacturing',
  },
};

export default function ManufacturingPage() {
  return <ManufacturingClient />;
}
