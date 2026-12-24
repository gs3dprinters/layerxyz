import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { CartDrawer } from '@/components/layout/CartDrawer';
import { CartProvider } from '@/lib/cart-context';
import { STUDIO_INFO } from '@/lib/config';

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
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'LAYER XYZ',
    url: STUDIO_INFO.siteUrl,
    logo: `${STUDIO_INFO.siteUrl}/images/products/kala-portrait-statue/primary.webp`,
    description: STUDIO_INFO.description,
    ...(STUDIO_INFO.email && { email: STUDIO_INFO.email }),
    telephone: '+918610549543',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Coimbatore',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+918610549543',
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['English', 'Tamil'],
    },
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <meta name="robots" content="index, follow" />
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
