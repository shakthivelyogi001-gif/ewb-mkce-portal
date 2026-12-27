import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSiteSettings } from "@/lib/data";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "EWB India — MKCE Chapter | Engineering Sustainable Communities",
  description:
    "Official web portal and club management platform for Engineers Without Borders (EWB) India — M. Kumarasamy College of Engineering (MKCE) Student Chapter, Karur, Tamil Nadu.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} dark`}>
      <body className="min-h-screen bg-[#0B0F17] font-sans text-slate-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        <div className="flex min-h-screen flex-col">
          <AnnouncementBanner announcement={settings.announcement} />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}

