"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Send, Store } from "lucide-react";

export function OrganizerApplyForm() {
  const router = useRouter();
  const [communityName, setCommunityName] = useState("");
  const [handle, setHandle] = useState("");
  const [instagram, setInstagram] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/organizer/application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          communityName,
          handle,
          instagram,
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "Pengajuan gagal dikirim.");
        return;
      }
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[16px] border border-line bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-30px_rgba(0,0,0,0.18)] sm:p-7"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="lx-eyebrow text-muted">
            Pendaftaran organizer
          </p>
          <h2 className="type-h3 mt-2 tracking-[-0.02em] text-ink">
            Ceritakan komunitasmu
          </h2>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-line bg-subtle text-ink">
          <Store className="h-5 w-5" />
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="type-label text-ink">Nama komunitas / brand</span>
          <input
            type="text"
            required
            minLength={2}
            value={communityName}
            onChange={(event) => setCommunityName(event.target.value)}
            placeholder="Contoh: Komunitas Kopi Renon"
            className="lx-input mt-2 h-12 px-4"
          />
        </label>
        <label className="block">
          <span className="type-label text-ink">Handle</span>
          <input
            type="text"
            required
            minLength={2}
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            placeholder="@komunitaskopi"
            className="lx-input mt-2 h-12 px-4"
          />
        </label>
        <label className="block">
          <span className="type-label text-ink">Instagram (opsional)</span>
          <input
            type="text"
            value={instagram}
            onChange={(event) => setInstagram(event.target.value)}
            placeholder="https://instagram.com/..."
            className="lx-input mt-2 h-12 px-4"
          />
        </label>
      </div>

      <p className="type-support mt-4 rounded-[10px] bg-subtle p-4 text-muted">
        Admin akan memeriksa pengajuan. Setelah disetujui, akunmu mendapat peran organizer dan
        akses ke dashboard, pembuatan event, paket, serta scanner check-in.
      </p>

      {error ? (
        <p className="type-label mt-4 rounded-[8px] bg-danger-soft px-3.5 py-2.5 text-danger-text">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="lx-btn lx-btn-primary mt-6 h-12 px-5"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        Kirim pengajuan
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
