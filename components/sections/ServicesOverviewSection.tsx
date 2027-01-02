import { ServiceLinkGrid } from '@/components/seo/ServicePage';

export function ServicesOverviewSection() {
  return (
    <section className="py-20 sm:py-24 px-6 sm:px-10 lg:px-16 bg-[#F5F0E8] border-t border-[#E8DCCB]">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-10">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#242321] mb-3">
            3D printing and design in Coimbatore
          </h2>
          <p className="text-base text-[#5A564E] leading-relaxed">
            We design and print in our Coimbatore studio for homes, students, startups and factories, and deliver across
            Tamil Nadu and the rest of India.
          </p>
        </div>
        <ServiceLinkGrid />
      </div>
    </section>
  );
}
