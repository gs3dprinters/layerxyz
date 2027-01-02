import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { CartDrawer } from '@/components/layout/CartDrawer';
import { CartProvider } from '@/lib/cart-context';
import { JsonLd } from '@/components/seo/JsonLd';
import { STUDIO_INFO } from '@/lib/config';
import { businessJsonLd, websiteJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(STUDIO_INFO.siteUrl),
  title: {
    default: 'LAYER XYZ — Custom 3D Printed Products & Industrial 3D Printing | India',
    template: '%s | LAYER XYZ',
  },
  description:
    'From custom sculptures and God idols to precision-engineered industrial components, CAD design, and bulk 3D printing starting at ₹5/gram in Coimbatore, India.',
  openGraph: {
    siteName: 'LAYER XYZ',
    locale: 'en_IN',
    type: 'website',
    url: STUDIO_INFO.siteUrl,
    images: ['/images/og/layer-xyz.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLd data={[businessJsonLd(), websiteJsonLd()]} />
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
      </head>
      <body className="min-h-screen bg-[#F5F0E8] font-sans text-[#242321] antialiased">
        <CartProvider>
          <Navbar />
          <CartDrawer />
          <main>{children}</main>
          <Footer />
          <WhatsAppButton />
        </CartProvider>
      </body>
    </html>
  );
}
