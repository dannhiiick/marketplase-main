import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PlayToys — Қазақстандағы балалар ойыншықтары дүкені",
  description: "Қазақстандағы балаларға арналған ең жақсы ойыншықтар дүкені. LEGO, плюшті ойыншықтар, білімді ожаттар және тағы басқа! PlayToys маркетплейсінде.",
  keywords: ["ойыншық", "балалар", "LEGO", "қазақстан", "дүкен", "оқу", "жеткізу"],
  authors: [{ name: "PlayToys" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "PlayToys — Қазақстандағы балалар ойыншықтары дүкені",
    description: "Қазақстандағы балаларға арналған ойыншықтар маркетплейісі.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="kz" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
