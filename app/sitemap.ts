import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";

  cacheLife("hours");

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const baseUrl = siteUrl.replace(/\/+$/, "");

  return [
    {
      url: baseUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/produk`,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];
}
