import { ContactSection } from "@/components/sections/ContactUsSection";
import HeroSection from "@/components/sections/HeroSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";

import PopularDestinationsSection from "@/components/sections/PopularDestinationsSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <div id="how-it-works">
        <HowItWorksSection />
      </div>
      <div id="destinations">
        <PopularDestinationsSection />
      </div>
      <div id="testimonials">
        <TestimonialsSection />
      </div>
      <div id="contact">
        <ContactSection />
      </div>
    </main>
  );
}
