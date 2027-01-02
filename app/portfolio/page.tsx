import type { Metadata } from 'next';
import PortfolioClient from './PortfolioClient';

export const metadata: Metadata = {
  title: 'Portfolio — Custom Statues, Deity Idols & 3D Printed Components',
  description:
    'Explore genuine custom statues, religious idols, personalised figurines, functional prototypes, and industrial components manufactured at LAYER XYZ in Coimbatore.',
  alternates: {
    canonical: 'https://layerxyz.in/portfolio',
  },
};

export default function PortfolioPage() {
  return <PortfolioClient />;
}
