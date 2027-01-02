import type { Metadata } from 'next';
import CollectionsClient from './CollectionsClient';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: '3D Printed Collections: Sculptures, Figurines and Decor',
  description:
    'Groups of 3D printed sculptures, figurines and home objects from LAYER XYZ in Coimbatore, made to order.',
  path: '/collections',
});

export default function CollectionsPage() {
  return <CollectionsClient />;
}
