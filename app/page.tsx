import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Problem } from "@/components/landing/Problem";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Features } from "@/components/landing/Features";
import { Cooperatives } from "@/components/landing/Cooperatives";
import { Pricing } from "@/components/landing/Pricing";
import { Community } from "@/components/landing/Community";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />
        <Problem />
        <HowItWorks />
        <Features />
        <Cooperatives />
        <Pricing />
        <Community />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
