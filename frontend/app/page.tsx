import { HeroSection } from './_components/hero-section';
import { HowItWorksSection } from './_components/how-it-works-section';
import { DestinationsSection } from './_components/destinations-section';
import { TestimonialsSection } from './_components/testimonials-section';
import { ContactSection } from './_components/contact-section';

export default function Home() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <DestinationsSection />
      <TestimonialsSection />
      <ContactSection />
    </>
  );
}
