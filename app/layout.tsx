import type { ReactNode } from "react";
import { Space_Grotesk, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen bg-gradient-to-b from-[#f5f4ef] via-[#f8f7f4] to-[#eef3f3] text-slate-900">
        <div className="subtle-grid min-h-screen">
          {children}
          <Toaster richColors position="top-right" />
        </div>
      </body>
    </html>
  );
}
