import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { DemoProvider } from "@/components/demo-provider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "lockitin.id — Micro-events & komunitas di Bali",
  description:
    "Temukan workshop, live cooking, networking, dan komunitas lokal di Denpasar, Renon, Sanur, Canggu, dan Ubud. Pilih minatmu, amankan kursi, dan check-in dengan QR.",
  keywords: [
    "event Bali",
    "komunitas Bali",
    "workshop Denpasar",
    "micro event",
    "lockitin.id",
  ],
  openGraph: {
    title: "lockitin.id — Ketemu orang baru. Tanpa drama.",
    description:
      "Micro-event dan komunitas lokal di Bali. Rekomendasi sesuai minat, kursi real-time, checkout transparan, check-in QR.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${instrument.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink">
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
