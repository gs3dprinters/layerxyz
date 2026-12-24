import type { Metadata } from 'next';
import ThreeDPrintingClient from './ThreeDPrintingClient';

export const metadata: Metadata = {
  title: '3D Printing Services Starting at ₹5/gram | LAYER XYZ Coimbatore',
  description:
    'FDM 3D printing services starting at ₹5/gram in PLA, PLA+, and PETG, plus ABS. Send us STL, 3MF, STEP, or OBJ files for prototypes and batch manufacturing at our Coimbatore studio.',
  alternates: {
    canonical: 'https://layerxyz.vercel.app/3d-printing',
  },
};

export default function ThreeDPrintingPage() {
  return <ThreeDPrintingClient />;
}
