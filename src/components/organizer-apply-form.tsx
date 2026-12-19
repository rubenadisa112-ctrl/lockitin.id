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
      className="rounded-[28px] border border-line bg-paper p-5 shadow-[0_24px_60px_-48px_rgba(61,48,43,0.5)] sm:p-7"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
            Pendaftaran organizer
          </p>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-[-0.02em] text-ink">
            Ceritakan komunitasmu
          </h2>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary text-accent">
          <Store className="h-5 w-5" />
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-xs font-bold text-ink">Nama komunitas / brand</span>
          <input
            type="text"
            required
            minLength={2}
            value={communityName}
            onChange={(event) => setCommunityName(event.target.value)}
            placeholder="Contoh: Komunitas Kopi Renon"
            className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none placeholder:text-muted focus:border-primary"
          />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink">Handle</span>
          <input
            type="text"
            required
            minLength={2}
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            placeholder="@komunitaskopi"
            className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none placeholder:text-muted focus:border-primary"
          />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-ink">Instagram (opsional)</span>
          <input
            type="text"
            value={instagram}
            onChange={(event) => setInstagram(event.target.value)}
            placeholder="https://instagram.com/..."
            className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none placeholder:text-muted focus:border-primary"
          />
        </label>
      </div>

      <p className="mt-4 rounded-2xl bg-subtle p-4 text-[11px] leading-5 text-muted">
        Admin akan memeriksa pengajuan. Setelah disetujui, akunmu mendapat peran organizer dan
        akses ke dashboard, pembuatan event, paket, serta scanner check-in.
      </p>

      {error ? (
        <p className="mt-4 rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-bold text-danger-text">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="mt-5 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-on-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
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
