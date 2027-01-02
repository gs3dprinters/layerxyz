import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'View Our Statues in 3D',
  description:
    'Turn and zoom LAYER XYZ statues and gifts in 3D, and try different colours and finishes before you order.',
  path: '/3d-studio',
});

export default function StudioLayout({ children }: { children: ReactNode }) {
  return children;
}
