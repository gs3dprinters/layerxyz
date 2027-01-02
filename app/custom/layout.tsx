import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Custom 3D Printing from Your Idea, Photo or Sketch',
  description:
    'Tell us what you want made. We turn photos, sketches and 3D files into printed statues, gifts, models and parts. Get a quote on WhatsApp.',
  path: '/custom',
});

export default function CustomLayout({ children }: { children: ReactNode }) {
  return children;
}
