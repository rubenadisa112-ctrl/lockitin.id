import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { DemoProvider } from "@/components/demo-provider";
import { getAppData } from "@/lib/db";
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

const themeScript = `(function(){try{var stored=localStorage.getItem("lockitin-theme");var dark=stored?stored==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",dark);}catch(error){}})();`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const initialData = await getAppData();
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${jakarta.variable} ${instrument.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink">
        <DemoProvider initialData={initialData}>{children}</DemoProvider>
      </body>
    </html>
  );
}
