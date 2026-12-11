import Hero from "@/components/storefront/Hero";
import CategoryNav from "@/components/storefront/CategoryNav";
import Features from "@/components/storefront/Features";
import FeaturedProducts from "@/components/storefront/FeaturedProduct";
import BranchSection from "@/components/storefront/BranchSection";
import HowToOrder from "@/components/storefront/HowToOrder";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F8FAFD] text-[#304A66]">
      <Hero />
      <CategoryNav />
      <Features />
      <FeaturedProducts />
      <BranchSection />
      <HowToOrder />
    </main>
  );
}
