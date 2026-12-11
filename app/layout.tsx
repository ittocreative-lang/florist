
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { Geist, Geist_Mono } from "next/font/google";
import { prisma } from "@/lib/prisma";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  "use cache";

  cacheLife("hours");
  cacheTag("site-metadata");

  const settings = await prisma.setting.findMany({
    where: {
      key: {
        in: [
          "website_title",
          "website_description",
          "website_keywords",
          "website_author",
          "website_canonical",
          "store_name",
          "store_description",
          "store_logo",
          "og_title",
          "og_description",
          "og_image",
          "og_type",
          "og_locale",
          "twitter_card",
          "twitter_site",
          "twitter_title",
          "twitter_description",
          "twitter_image",
          "google_site_verification",
          "seo_robots",
        ],
      },
    },
    select: {
      key: true,
      value: true,
    },
  });

  const data = Object.fromEntries(
    settings.map((item) => [item.key, item.value || ""])
  );

  // IDENTITAS TOKO
  const storeName = data.store_name || "Florist";

  // SEO UTAMA
  const title = data.website_title || storeName;

  const description =
    data.website_description ||
    data.store_description ||
    "Menghadirkan rangkaian bunga untuk setiap momen berharga.";

  const keywords = (data.website_keywords || "")
    .split(",")
    .map((item: string) => item.trim())
    .filter(Boolean);

  // DOMAIN WEBSITE
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || ""
  ).replace(/\/+$/, "");

  // CANONICAL
  const canonical = data.website_canonical || "";

  const canonicalUrl = canonical
    ? canonical
    : undefined;

  // GAMBAR OPEN GRAPH
  const ogImage = data.og_image || data.store_logo || "";

  // GAMBAR TWITTER
  const twitterImage = data.twitter_image || ogImage;

  // KONVERSI URL GAMBAR MENJADI STRING ABSOLUT
  const toAbsoluteUrl = (value: string): string => {
    if (!value) return "";

    if (/^https?:\/\//i.test(value)) {
      return value;
    }

    if (!siteUrl) {
      return value;
    }

    return `${siteUrl}/${value.replace(/^\/+/, "")}`;
  };

  const absoluteOgImage = toAbsoluteUrl(ogImage);
  const absoluteTwitterImage = toAbsoluteUrl(twitterImage);
  const absoluteLogo = toAbsoluteUrl(data.store_logo || "");

  // ROBOTS / INDEXING
  const robotsValue = (
    data.seo_robots || "index, follow"
  ).toLowerCase();

  const robotsDirectives = robotsValue
    .split(",")
    .map((item: string) => item.trim());

  const index = !robotsDirectives.includes("noindex");
  const follow = !robotsDirectives.includes("nofollow");

  // METADATA
  return {
    title,

    description,

    ...(keywords.length > 0 ? { keywords } : {}),

    ...(data.website_author
      ? {
          authors: [
            {
              name: data.website_author,
            },
          ],
        }
      : {}),

    ...(canonicalUrl
      ? {
          alternates: {
            canonical: canonicalUrl,
          },
        }
      : {}),

    // FAVICON
    icons: absoluteLogo
      ? {
          icon: absoluteLogo,
          shortcut: absoluteLogo,
          apple: absoluteLogo,
        }
      : undefined,

    // OPEN GRAPH
    openGraph: {
      type: "website",
      locale: data.og_locale || "id_ID",
      siteName: storeName,
      title: data.og_title || title,
      description: data.og_description || description,

      ...(absoluteOgImage
        ? {
            images: [
              {
                url: absoluteOgImage,
                width: 1200,
                height: 630,
                alt: title,
              },
            ],
          }
        : {}),

      ...(canonicalUrl
        ? {
            url: canonicalUrl,
          }
        : {}),
    },

    // TWITTER CARD
    twitter: {
      card:
        data.twitter_card === "summary"
          ? "summary"
          : "summary_large_image",

      title: data.twitter_title || data.og_title || title,

      description:
        data.twitter_description ||
        data.og_description ||
        description,

      ...(data.twitter_site
        ? {
            site: data.twitter_site,
          }
        : {}),

      ...(absoluteTwitterImage
        ? {
            images: [absoluteTwitterImage],
          }
        : {}),
    },

    // GOOGLE INDEXING
    robots: {
      index,
      follow,

      googleBot: {
        index,
        follow,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    // GOOGLE SEARCH CONSOLE
    ...(data.google_site_verification
      ? {
          verification: {
            google: data.google_site_verification,
          },
        }
      : {}),
  };
}

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
