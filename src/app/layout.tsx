import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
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
  title: "User Registry — Pin Your Hometown",
  description:
    "Register and pin your hometown on an interactive world map. A full-stack Next.js + Supabase application.",
  keywords: ["user registry", "map", "hometown", "supabase", "next.js"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-animated-gradient">
        <Navbar />
        <main className="flex-1">{children}</main>

        {/* Footer */}
        <footer className="border-t border-white/5 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm text-slate-500">
              Built with{" "}
              <span className="text-cyan-400">Next.js</span> +{" "}
              <span className="text-emerald-400">Supabase</span> +{" "}
              <span className="text-blue-400">Leaflet</span>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
