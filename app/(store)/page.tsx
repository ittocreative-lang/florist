import Hero from "@/components/storefront/Hero";
import CategoryNav from "@/components/storefront/CategoryNav";
import Features from "@/components/storefront/Features";
import FeaturedProducts from "@/components/storefront/FeaturedProduct";
import TrustSection from "@/components/storefront/TrustSection";
import ContactWhatsApp from "@/components/storefront/ContactWhatsApp";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F8FAFD] text-[#304A66]">
      {/* 1. Tampilan utama dan identitas toko */}
      <Hero />

      {/* 2. Pilihan kategori produk */}
      <CategoryNav />

      {/* 3. Keunggulan toko */}
      <Features />

      {/* 4. Produk unggulan */}
      <FeaturedProducts />

      {/* 5. Bangun kepercayaan pengunjung */}
      <TrustSection />
      <ContactWhatsApp />
    </main>
  );
}