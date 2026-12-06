
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import ProblemSection from "@/components/landing/ProblemSection";
import SolutionSection from "@/components/landing/SolutionSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import AudienceSection from "@/components/landing/AudienceSection";
import ProductWalkthrough from "@/components/landing/ProductWalkthrough";
import FAQSection from "@/components/landing/FAQSection";
import FinalCTASection from "@/components/landing/FinalCTASection";
import Footer from "@/components/landing/Footer";

export const metadata = {
  title: "Simple Fee Management for Teachers & Institutes | FeePing",
  description:
    "Manage students, invoices, payments and fee records in one simple workspace with FeePing. Built for independent teachers and coaching institutes.",
};

export default function HomePage() {
  return (
    <div id="top">
      <Navbar />

      <main>
        <Hero />
        <ProblemSection />
        <SolutionSection />
        <FeaturesSection />
        <HowItWorksSection />
        <AudienceSection />
        <ProductWalkthrough />
        <FAQSection />
        <FinalCTASection />
      </main>

      <Footer />
    </div>
  );
}
