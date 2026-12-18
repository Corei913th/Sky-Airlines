import { ResumeBookingBanner } from '@/components/resume-booking/resume-booking-banner';
import { CategoriesSection } from './_components/categories-section';
import { CtaSection } from './_components/cta-section';
import { DestinationsSection } from './_components/destinations-section';
import { FaqSection } from './_components/faq-section';
import { HeroSection } from './_components/hero-section';
import { HowItWorksSection } from './_components/how-it-works-section';
import { RecommendSection } from './_components/recommend-section';
import { ReviewsSection } from './_components/reviews-section';
import { SearchDestinationProvider } from './_components/search-destination-provider';
import { TrustSection } from './_components/trust-section';

export default function Home() {
  return (
    <div className="bg-slate-50 dark:bg-background">
      <ResumeBookingBanner />
      <SearchDestinationProvider>
        <HeroSection />
        <CategoriesSection />
        <DestinationsSection />
        <RecommendSection />
        <TrustSection />
        <HowItWorksSection />
        <ReviewsSection />
        <FaqSection />
        <CtaSection />
      </SearchDestinationProvider>
    </div>
  );
}
