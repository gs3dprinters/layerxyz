import type { Metadata } from 'next';
import PortfolioClient from './PortfolioClient';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: '3D Printing Portfolio: Statues, Idols and Parts',
  description:
    'Photos of 3D prints made by LAYER XYZ in Coimbatore: portrait statues, deity idols, figurines, name gifts and working parts.',
  path: '/portfolio',
});

export default function PortfolioPage() {
  return <PortfolioClient />;
}
