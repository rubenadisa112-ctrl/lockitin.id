"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle, Clock } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DemoRoleGuard } from "@/components/demo-role-guard";
import { cn } from "@/lib/utils";

type Escalation = {
  id: string;
  eventTitle: string;
  userName: string;
  topic: string;
  reason: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  createdAt: string;
  deadlineAt: string;
};

const statusStyles: Record<string, string> = {
  open: "bg-warning-soft text-warning-text",
  in_progress: "bg-primary-soft text-accent",
  resolved: "bg-success-soft text-success-text",
  closed: "bg-subtle text-muted",
};

const statusLabels: Record<string, string> = {
  open: "Baru",
  in_progress: "Dikerjakan",
  resolved: "Selesai",
  closed: "Ditutup",
};

export default function EscalationQueuePageRoute() {
  return (
    <DemoRoleGuard allowed={["admin"]}>
      <EscalationQueuePage />
    </DemoRoleGuard>
  );
}

function EscalationQueuePage() {
  const [queue, setQueue] = useState<Escalation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/agent/queue")
      .then((res) => res.json())
      .then((data) => {
        setQueue(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <>
      <SiteHeader variant="dashboard" />
      <main className="flex-1 bg-cream">
        <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8">
          <div>
            <p className="lx-eyebrow text-muted">Admin · Escalation</p>
            <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
              Antrean Eskalasi Agent
            </h1>
            <p className="type-support mt-3 max-w-[600px] text-muted">
              Pertanyaan yang tidak bisa dijawab AI Agent otomatis akan masuk ke sini. Target
              respons di bawah 12 jam.
            </p>
          </div>

          <div className="mt-8 rounded-[16px] border border-line bg-paper overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-muted">
                Memuat antrean eskalasi...
              </div>
            ) : queue.length === 0 ? (
              <div className="p-10 text-center">
                <CheckCircle className="mx-auto h-10 w-10 text-success-text" />
                <p className="type-h3 mt-4 text-ink">Semua eskalasi sudah tertangani.</p>
                <p className="type-support mt-2 text-muted">
                  Tidak ada antrean baru saat ini.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line type-label uppercase tracking-[0.12em] text-muted">
                      <th className="px-6 py-3.5">ID</th>
                      <th className="px-4 py-3.5">Event</th>
                      <th className="px-4 py-3.5">Penanya</th>
                      <th className="px-4 py-3.5">Topik</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Tenggat</th>
                      <th className="px-6 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {queue.map((item) => {
                      const deadlineDate = new Date(item.deadlineAt);
                      const now = new Date();
                      const isOverdue = deadlineDate < now && item.status === "open";
                      const hoursLeft = Math.round(
                        (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60),
                      );

                      return (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-subtle/70"
                        >
                          <td className="px-6 py-4 font-mono text-xs text-ink">
                            {item.id}
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-semibold text-ink">{item.eventTitle}</p>
                          </td>
                          <td className="px-4 py-4 text-muted">{item.userName}</td>
                          <td className="px-4 py-4">
                            <span className="inline-flex rounded-full bg-secondary px-2.5 py-1 type-label text-accent">
                              {item.topic}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={cn(
                                "inline-flex rounded-full px-2.5 py-1 type-label uppercase tracking-[0.08em]",
                                statusStyles[item.status],
                              )}
                            >
                              {statusLabels[item.status]}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            {isOverdue ? (
                              <span className="flex items-center gap-1.5 text-xs text-danger-text">
                                <AlertCircle className="h-3.5 w-3.5" />
                                Terlambat
                              </span>
                            ) : (
                              <span className="flex items-center gap-1.5 text-xs text-muted">
                                <Clock className="h-3.5 w-3.5" />
                                {hoursLeft}j lagi
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              type="button"
                              className="type-action inline-flex items-center gap-1 rounded-full border border-line bg-paper px-3 py-1.5 text-ink transition-colors hover:bg-subtle"
                            >
                              Tangani
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="mt-6 rounded-[16px] border border-line bg-paper p-5 sm:p-6">
            <h2 className="type-h3 text-ink">Catatan</h2>
            <ul className="type-support mt-3 space-y-2 text-muted">
              <li>
                • Target respons eskalasi: di bawah 12 jam untuk mempertahankan kepercayaan
                peserta.
              </li>
              <li>
                • Topik &quot;Refund&quot; atau &quot;Dispute&quot; harus diprioritaskan sebelum H+2 (pencairan Tahap
                2).
              </li>
              <li>
                • Admin dapat mengubah status eskalasi dan menambahkan catatan respons untuk log
                audit.
              </li>
              <li>
                • Fase A (demo lomba): Data eskalasi di atas adalah mock. Di produksi akan
                terhubung ke database Supabase dan notifikasi email/WhatsApp.
              </li>
            </ul>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
