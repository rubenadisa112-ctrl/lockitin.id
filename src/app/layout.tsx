import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { DemoProvider } from "@/components/demo-provider";
import { TrackProvider } from "@/components/track-provider";
import { getAppData } from "@/lib/db";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-head",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const initialData = await getAppData();
  return (
    <html lang="id" className={`${plusJakarta.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink">
        <DemoProvider initialData={initialData}>
          <TrackProvider>{children}</TrackProvider>
        </DemoProvider>
      </body>
    </html>
  );
}
