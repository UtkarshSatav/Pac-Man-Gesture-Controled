import type { Metadata } from "next";
import { Geist, Geist_Mono, Press_Start_2P, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const pressStart2P = Press_Start_2P({ weight: "400", variable: "--font-pixel", subsets: ["latin"] });
const shareTechMono = Share_Tech_Mono({ weight: "400", variable: "--font-mono", subsets: ["latin"] });

export const viewport = {
  themeColor: "#F5C518",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "PAC-MAN | Classic & Gesture",
  description: "Play Pac-Man with keyboard controls or hand gesture recognition. A retro arcade experience with a modern twist.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${pressStart2P.variable} ${shareTechMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
