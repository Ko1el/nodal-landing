import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Nodal — Route every prompt to the right model",
  description:
    "One endpoint, 120+ frontier models. Nodal routes each request by quality, latency, cost and carbon — automatically.",
};

export const viewport: Viewport = {
  themeColor: "#05070e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body>
        <noscript>
          <style>{`.intro-hide{visibility:visible!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
