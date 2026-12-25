import type { Metadata } from "next";
import { PublicTicketClient } from "@/components/public-ticket-client";

type TicketPageProps = {
  params: Promise<{ code: string }>;
};

export const metadata: Metadata = {
  title: "Verifikasi e-tiket — lockitin.id",
  robots: { index: false, follow: false },
};

export default async function PublicTicketPage({ params }: TicketPageProps) {
  const { code } = await params;
  return <PublicTicketClient code={code} />;
}
