import { Open_Sans } from "next/font/google";

import Navbar from "@/components/storefront/Navbar";
import Footer from "@/components/storefront/Footer";
import WhatsAppFloating from "@/components/storefront/WhatsappFloating";

const openSans = Open_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-open-sans",
});

export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`${openSans.variable} font-sans antialiased`}>
      <Navbar />
      {children}
      <Footer />
      <WhatsAppFloating />
    </div>
  );
}
