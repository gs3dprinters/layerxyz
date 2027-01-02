import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: '3D Printed Statues, Idols and Gifts Online',
  description:
    'Shop 3D printed statues, God idols, figurines, name keychains and home decor, made to order in Coimbatore and delivered across India.',
  path: '/shop',
});

export default function ShopLayout({ children }: { children: ReactNode }) {
  return children;
}
