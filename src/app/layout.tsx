import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import { features } from "@/lib/env";

// Body and headings — Plus Jakarta Sans, the theme's choice (see the theme block at the end of globals.css)
const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-custom",
  subsets: ["latin"],
  display: "swap",
});

// Code + labels — JetBrains Mono
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Monthwell — Your money this month",
    template: "%s · Monthwell",
  },
  description:
    "Monthwell keeps your money in view: what came in, what went out, what's left to spend and what you're saving for. Designed in GliaKit Studio on the GliaKit kit.",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  // A staging or demo deployment stays out of search; links on it can still be followed.
  ...(features.noindex && { robots: { index: false, follow: true } }),
};

export const viewport: Viewport = {
  themeColor: "#f4f4f5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The data-* attributes switch on the theme's card effects, density and
    // component styles, as GliaKit Studio set them (see globals.css).
    <html
      lang="en"
      suppressHydrationWarning
      data-backdrop="plain"
      data-canvas="custom"
      data-heading-weight=""
      data-button="flat"
      data-card="borderless"
      data-input="filled"
      data-table="minimal"
      data-tabs="segmented"
      data-labels="plain"
      data-avatar="realistic"
      data-chips="soft"
      data-progress="thin"
      data-menus="elevated"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider defaultTheme="light">{children}</ThemeProvider>
      </body>
    </html>
  );
}
