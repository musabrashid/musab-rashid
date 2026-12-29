import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const sans = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Musab Rashid | Senior Product Analyst",
  description:
    "Personal site of Musab Rashid — Senior Product Analyst at United Airlines, focused on digital insights, product analytics, and data-driven roadmap prioritization.",
  openGraph: {
    title: "Musab Rashid | Senior Product Analyst",
    description:
      "Product analytics, voice of customer, and data-driven product decisions.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#124539" },
    { media: "(prefers-color-scheme: dark)", color: "#14493c" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="font-sans">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
