"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Loader2,
  LogOut,
  Save,
  Ticket,
  UserRound,
} from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { interests as allInterests } from "@/lib/data";
import type { AuthUser, Interest } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProfileForm({ initialUser }: { initialUser: AuthUser }) {
  const router = useRouter();
  const { logout } = useDemo();
  const [name, setName] = useState(initialUser.name);
  const [selected, setSelected] = useState<Interest[]>(initialUser.interests);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function toggleInterest(interest: Interest) {
    setError("");
    setMessage("");
    setSelected((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (name.trim().length < 2) {
      setError("Nama minimal 2 karakter.");
      return;
    }
    if (selected.length === 0) {
      setError("Pilih minimal satu minat.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), interests: selected }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) {
        setError(data?.error ?? "Profil gagal disimpan.");
        return;
      }
      setMessage("Profil dan minatmu tersimpan.");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  const roleLabel =
    initialUser.role === "admin"
      ? "Admin"
      : initialUser.role === "organizer"
        ? "Organizer"
        : "Peserta";

  return (
    <>
      <SiteHeader variant="dashboard" />
      <main className="flex-1">
        <div className="mx-auto max-w-[1040px] px-5 pb-20 pt-9 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                Profil akun
              </p>
              <h1 className="mt-2 font-display text-[48px] leading-[0.92] tracking-[-0.03em] text-ink sm:text-[58px]">
                Halo, {initialUser.name}.
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
                <span className="rounded-full bg-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-on-primary">
                  {roleLabel}
                </span>
                <span>{initialUser.email}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 text-xs font-bold text-danger-text transition-colors hover:bg-danger-soft"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
            <form
              onSubmit={handleSubmit}
              className="rounded-[28px] border border-line bg-paper p-5 sm:p-7"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                    Preferensi
                  </p>
                  <h2 className="mt-1.5 text-xl font-extrabold tracking-[-0.02em] text-ink">
                    Nama dan minatmu
                  </h2>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary text-accent">
                  <UserRound className="h-5 w-5" />
                </span>
              </div>

              <label className="mt-6 block">
                <span className="text-xs font-bold text-ink">Nama</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                />
              </label>

              <div className="mt-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-bold text-ink">Minat kamu</p>
                  <span className="text-[11px] font-semibold text-muted">
                    Untuk rekomendasi acara
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {allInterests.map((interest) => {
                    const active = selected.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        aria-pressed={active}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition-colors",
                          active
                            ? "border-primary bg-primary text-on-primary"
                            : "border-line bg-paper text-ink/75 hover:border-primary/40 hover:bg-secondary/50",
                        )}
                      >
                        {active ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              {error ? (
                <p className="mt-4 rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-bold text-danger-text">
                  {error}
                </p>
              ) : null}
              {message ? (
                <p className="mt-4 flex items-center gap-2 rounded-xl bg-success-soft px-3.5 py-2.5 text-xs font-bold text-success-text">
                  <CheckCircle2 className="h-4 w-4" />
                  {message}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={saving}
                className="mt-5 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-on-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan profil
              </button>
            </form>

            <aside className="space-y-4">
              <section className="rounded-[28px] border border-line bg-paper p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                  Akses cepat
                </p>
                <div className="mt-4 space-y-2.5">
                  <Link
                    href="/tiket"
                    className="flex h-11 items-center gap-2 rounded-2xl border border-line bg-paper px-4 text-xs font-bold text-ink transition-colors hover:bg-subtle"
                  >
                    <Ticket className="h-4 w-4 text-accent" />
                    Tiket saya
                  </Link>
                  {initialUser.role === "user" ? (
                    <Link
                      href="/organizer/daftar"
                      className="flex h-11 items-center gap-2 rounded-2xl bg-secondary px-4 text-xs font-bold text-accent transition-colors hover:bg-primary-soft"
                    >
                      <UserRound className="h-4 w-4" />
                      Daftar jadi organizer
                    </Link>
                  ) : (
                    <Link
                      href={initialUser.role === "admin" ? "/admin" : "/organizer"}
                      className="flex h-11 items-center gap-2 rounded-2xl bg-secondary px-4 text-xs font-bold text-accent transition-colors hover:bg-primary-soft"
                    >
                      <UserRound className="h-4 w-4" />
                      {initialUser.role === "admin" ? "Buka admin review" : "Buka dashboard organizer"}
                    </Link>
                  )}
                </div>
              </section>
              <p className="rounded-2xl bg-subtle p-4 text-[11px] leading-5 text-muted">
                Peran akun tidak dapat diubah dari halaman ini. Perubahan peran organizer hanya
                lewat persetujuan admin, sedangkan admin hanya lewat seed server.
              </p>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
