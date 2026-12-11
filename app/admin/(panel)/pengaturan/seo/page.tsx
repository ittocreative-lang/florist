
import SettingForm from "../_components/SettingForm";

export default function SEOPage() {
  return (
    <div className="space-y-6">

      {/* SEO GOOGLE */}
      <SettingForm
        title="SEO Utama"
        description="Pengaturan utama agar website mudah ditemukan melalui Google."
        fields={[
          {
            key: "website_title",
            label: "Judul Website (Meta Title)",
            placeholder: "Florist - Toko Bunga Online",
            full: true,
          },
          {
            key: "website_description",
            label: "Meta Description",
            type: "textarea",
            rows: 4,
            placeholder:
              "Toko bunga florist menyediakan rangkaian bunga segar untuk wisuda, ulang tahun, pernikahan, dan berbagai momen spesial.",
            full: true,
          },
          {
            key: "website_keywords",
            label: "Kata Kunci Website",
            type: "textarea",
            rows: 3,
            placeholder:
              "toko bunga, florist, buket bunga, bunga wisuda, bunga ulang tahun",
            full: true,
          },
          {
            key: "website_author",
            label: "Website Author",
            placeholder: "Nama Brand Florist",
          },
          {
            key: "website_canonical",
            label: "Canonical URL",
            type: "url",
            placeholder: "https://domainkamu.com",
            full: true,
          },
        ]}
      />

      {/* SOCIAL MEDIA */}
      <SettingForm
        title="Social Media & Open Graph"
        description="Mengatur tampilan website ketika dibagikan ke WhatsApp, Facebook, dan media sosial lainnya."
        fields={[
          {
            key: "og_title",
            label: "Social Media Title",
            placeholder: "Florist - Bunga untuk Setiap Momen",
            full: true,
          },
          {
            key: "og_description",
            label: "Social Media Description",
            type: "textarea",
            rows: 3,
            placeholder:
              "Temukan berbagai rangkaian bunga untuk momen spesial Anda.",
            full: true,
          },
          {
            key: "og_image",
            label: "Social Media Image URL",
            type: "url",
            placeholder: "https://domainkamu.com/uploads/og-image.jpg",
            full: true,
          },
          {
            key: "og_type",
            label: "Open Graph Type",
            placeholder: "website",
          },
          {
            key: "og_locale",
            label: "Open Graph Locale",
            placeholder: "id_ID",
          },
        ]}
      />

      {/* TWITTER CARD */}
      <SettingForm
        title="Twitter Card"
        description="Pengaturan tampilan tautan website ketika dibagikan ke X atau Twitter."
        fields={[
          {
            key: "twitter_card",
            label: "Twitter Card Type",
            placeholder: "summary_large_image",
          },
          {
            key: "twitter_site",
            label: "Twitter / X Username",
            placeholder: "@namaflorist",
          },
          {
            key: "twitter_title",
            label: "Twitter Title",
            placeholder: "Florist - Toko Bunga",
            full: true,
          },
          {
            key: "twitter_description",
            label: "Twitter Description",
            type: "textarea",
            rows: 3,
            full: true,
          },
          {
            key: "twitter_image",
            label: "Twitter Image URL",
            type: "url",
            placeholder: "https://domainkamu.com/uploads/twitter-image.jpg",
            full: true,
          },
        ]}
      />

      {/* GOOGLE VERIFICATION */}
      <SettingForm
        title="Google Search Console"
        description="Masukkan kode verifikasi untuk menghubungkan website dengan Google Search Console."
        fields={[
          {
            key: "google_site_verification",
            label: "Google Site Verification",
            placeholder: "Masukkan kode verifikasi Google",
            full: true,
          },
          {
            key: "google_analytics_id",
            label: "Google Analytics ID",
            placeholder: "G-XXXXXXXXXX",
          },
          {
            key: "google_tag_manager_id",
            label: "Google Tag Manager ID",
            placeholder: "GTM-XXXXXXX",
          },
        ]}
      />

      {/* INDEXING */}
      <SettingForm
        title="Pengaturan Indexing"
        description="Mengatur apakah halaman website boleh ditemukan dan diikuti oleh mesin pencari."
        fields={[
          {
            key: "seo_robots",
            label: "Robots Directive",
            placeholder: "index, follow",
            full: true,
          },
          {
            key: "seo_sitemap_url",
            label: "Sitemap URL",
            type: "url",
            placeholder: "https://domainkamu.com/sitemap.xml",
            full: true,
          },
        ]}
      />

    </div>
  );
}
