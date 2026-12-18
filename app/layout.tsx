import type { Metadata, Viewport } from "next";
import { Playfair_Display, Allura, Jost } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import AnnouncementPopup from "@/components/AnnouncementPopup";
import PublicOnly from "@/components/PublicOnly";
import { getActiveAnnouncement } from "@/lib/announcements";
import "./globals.css";

export const revalidate = 60; // announcements update within a minute

const display = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-display",
});

const script = Allura({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
});

const sans = Jost({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: { default: "11th Aura", template: "%s | 11th Aura" },
  description: "Shop fragrances from 11th Aura in 10ml, 20ml, 30ml, 50ml and 100ml.",
};

export const viewport: Viewport = {
  themeColor: "#2A0F28",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const announcement = await getActiveAnnouncement();

  return (
    <html lang="en" className={`${display.variable} ${script.variable} ${sans.variable}`}>
      <body className="bg-ivory font-sans text-neutral-900 antialiased">
        <PublicOnly>
          <Navbar />
        </PublicOnly>
        {children}
        <PublicOnly>
          <Footer />
          <WhatsAppButton />
          <AnnouncementPopup announcement={announcement} />
        </PublicOnly>
      </body>
    </html>
  );
}