import type { Metadata } from 'next';
import HeroSection from '@/components/sections/HeroSection';
import BusinessDivisionsSection from '@/components/sections/BusinessDivisionsSection';
import IndustrialManufacturingSection from '@/components/sections/IndustrialManufacturingSection';
import ShopByCategorySection from '@/components/sections/ShopByCategorySection';
import FeaturedProductsSection from '@/components/sections/FeaturedProductsSection';
import CustomNameBoardSection from '@/components/sections/CustomNameBoardSection';
import ManufacturingFacilitySection from '@/components/sections/ManufacturingFacilitySection';
import OurProcessSection from '@/components/sections/OurProcessSection';
import PortfolioSection from '@/components/sections/PortfolioSection';
import WhyLayerxyzSection from '@/components/sections/WhyLayerxyzSection';
import ReviewsSection from '@/components/sections/ReviewsSection';
import FinalCTASection from '@/components/sections/FinalCTASection';

export const metadata: Metadata = {
  title: 'LAYER XYZ — Ideas. Designed. Manufactured. | Custom Products & 3D Printing India',
  description:
    'From custom sculptures, God idols, and personalised gifts to CAD design, rapid prototyping, and industrial bulk 3D printing starting at ₹5/gram in Coimbatore, India.',
  keywords: [
    'LAYER XYZ',
    'Industrial 3D printing India',
    '3D printing services Coimbatore',
    'Custom 3D printed statues India',
    'Bulk 3D printing manufacturing',
    'CAD design and 3D modelling',
    '3D printed God idols',
    'Personalised 3D printed gifts',
  ],
  alternates: {
    canonical: 'https://layerxyz.vercel.app',
  },
  openGraph: {
    title: 'LAYER XYZ — Ideas. Designed. Manufactured.',
    description:
      'From custom sculptures to precision-engineered components, we transform ideas into physical products through advanced 3D printing and manufacturing.',
    url: 'https://layerxyz.vercel.app',
    siteName: 'LAYER XYZ',
    locale: 'en_IN',
    type: 'website',
  },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F5F0E8] flex flex-col w-full overflow-hidden">
      {/* 1. Hero: Ideas. Designed. Manufactured. */}
      <HeroSection />

      {/* 2. Two Business Divisions: SHOP LAYER XYZ & LAYER XYZ MANUFACTURING */}
      <BusinessDivisionsSection />

      {/* 3. Industrial Manufacturing: Manufacturing Without Limits. */}
      <IndustrialManufacturingSection />

      {/* 4. Shop by Category */}
      <ShopByCategorySection />

      {/* 5. Featured Products */}
      <FeaturedProductsSection />

      {/* 5b. Custom Name Board Spotlight */}
      <CustomNameBoardSection />

      {/* 6. Our Manufacturing Facility */}
      <ManufacturingFacilitySection />

      {/* 7. How It Works (4-Step Process) */}
      <OurProcessSection />

      {/* 8. Portfolio */}
      <PortfolioSection />

      {/* 9. Why Choose Layer XYZ? */}
      <WhyLayerxyzSection />

      {/* 10. Customer feedback invitation (until real reviews are added) */}
      <ReviewsSection />

      {/* 11. Final CTA: Have an Idea? Let's Make It Real. */}
      <FinalCTASection />
    </div>
  );
}
