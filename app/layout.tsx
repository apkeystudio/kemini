import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Chat — Asisten AI Cerdas & Cepat",
  description:
    "AI Chat adalah asisten AI modern untuk menulis, coding, analisis, dan brainstorming dengan animasi interaktif.",
  verification: {
    google: "gp9pJEW_C4c_CBb8oTG-3-v3o2nXzRs7daGf1SSeSKg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
