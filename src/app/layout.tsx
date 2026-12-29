import type { Metadata, Viewport } from "next";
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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#0B0F17",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Engineers Without Borders (EWB) India — MKCE Chapter",
    template: "%s | EWB India — MKCE Chapter",
  },
  description:
    "Official web portal for Engineers Without Borders (EWB) India — M. Kumarasamy College of Engineering (Autonomous) Student Chapter (AAROH Student Club), Karur, Tamil Nadu. Explore sustainable engineering events, video archives, office bearers, and certificate verification.",
  keywords: [
    "EWB India",
    "EWB MKCE",
    "Engineers Without Borders",
    "MKCE Karur",
    "M. Kumarasamy College of Engineering",
    "AAROH Student Club",
    "Sustainable Engineering",
    "Student Chapter",
    "Certificate Verification",
    "Tamil Nadu",
  ],
  authors: [{ name: "EWB India — MKCE Chapter" }],
  creator: "EWB India — MKCE Chapter (AAROH Student Club)",
  publisher: "M. Kumarasamy College of Engineering (Autonomous), Karur",
  applicationName: "EWB India — MKCE Chapter Portal",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "EWB India — MKCE Chapter",
    title: "Engineers Without Borders (EWB) India — MKCE Chapter",
    description:
      "Engineering Sustainable Communities at M. Kumarasamy College of Engineering (Autonomous), Karur. Discover flagship events, community drives, office bearers, and verified certificates.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Engineers Without Borders (EWB) India — MKCE Chapter",
    description:
      "Official portal of EWB India — MKCE Chapter (AAROH Student Club), Karur. Events, media archives, leadership directory, and certificate verification.",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  robots: {
    index: true,
    follow: true,
  },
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

