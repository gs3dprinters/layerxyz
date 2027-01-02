import type { Metadata } from 'next';
import HeroSection from '@/components/sections/HeroSection';
import BusinessDivisionsSection from '@/components/sections/BusinessDivisionsSection';
import IndustrialManufacturingSection from '@/components/sections/IndustrialManufacturingSection';
import ShopByCategorySection from '@/components/sections/ShopByCategorySection';
import FeaturedProductsSection from '@/components/sections/FeaturedProductsSection';
import ManufacturingFacilitySection from '@/components/sections/ManufacturingFacilitySection';
import OurProcessSection from '@/components/sections/OurProcessSection';
import PortfolioSection from '@/components/sections/PortfolioSection';
import WhyLayerxyzSection from '@/components/sections/WhyLayerxyzSection';
import { ServicesOverviewSection } from '@/components/sections/ServicesOverviewSection';
import ReviewsSection from '@/components/sections/ReviewsSection';
import FinalCTASection from '@/components/sections/FinalCTASection';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'LAYER XYZ | 3D Printing, Custom Statues and Product Design in Coimbatore',
  description:
    '3D printing studio in Coimbatore, Tamil Nadu. Printing from ₹5 per gram, custom statues from photos, CAD and product design, prototypes and batches. Delivered across India.',
  path: '',
});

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

      {/* 6. Our Manufacturing Facility */}
      <ManufacturingFacilitySection />

      {/* 7. How It Works (4-Step Process) */}
      <OurProcessSection />

      {/* 8. Portfolio */}
      <PortfolioSection />

      {/* 9. Why Choose Layer XYZ? */}
      <WhyLayerxyzSection />

      {/* Plain links to each service, the cost guide and the free tools */}
      <ServicesOverviewSection />

      {/* 10. Customer feedback invitation (until real reviews are added) */}
      <ReviewsSection />

      {/* 11. Final CTA: Have an Idea? Let's Make It Real. */}
      <FinalCTASection />
    </div>
  );
}
