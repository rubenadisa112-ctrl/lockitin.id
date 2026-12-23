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
              <p className="lx-eyebrow text-muted">
                Profil akun
              </p>
              <h1 className="type-h1 mt-3 tracking-[-0.04em] text-ink">
                Halo, {initialUser.name}.
              </h1>
              <div className="type-label mt-3 flex flex-wrap items-center gap-2 text-muted">
                <span className="type-label rounded-full bg-primary px-3 py-1.5 uppercase tracking-[0.12em] text-on-primary">
                  {roleLabel}
                </span>
                <span>{initialUser.email}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="type-action inline-flex h-11 w-fit items-center gap-2 rounded-full border border-line bg-paper px-4 text-danger-text transition-colors hover:bg-danger-soft"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
            <form
              onSubmit={handleSubmit}
              className="rounded-[16px] border border-line bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-7"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="lx-eyebrow text-muted">
                    Preferensi
                  </p>
                  <h2 className="type-h3 mt-2 tracking-[-0.02em] text-ink">
                    Nama dan minatmu
                  </h2>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-line bg-subtle text-ink">
                  <UserRound className="h-5 w-5" />
                </span>
              </div>

              <label className="mt-6 block">
                <span className="type-label text-ink">Nama</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  className="lx-input mt-2 h-12 px-4"
                />
              </label>

              <div className="mt-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="type-label text-ink">Minat kamu</p>
                  <span className="type-label text-muted">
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
                          "type-action inline-flex items-center gap-1.5 rounded-full border px-3 py-2 transition-colors",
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
                <p className="type-label mt-4 rounded-[8px] bg-danger-soft px-3.5 py-2.5 text-danger-text">
                  {error}
                </p>
              ) : null}
              {message ? (
                <p className="type-label mt-4 flex items-center gap-2 rounded-[8px] bg-success-soft px-3.5 py-2.5 text-success-text">
                  <CheckCircle2 className="h-4 w-4" />
                  {message}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={saving}
                className="lx-btn lx-btn-primary mt-6 h-12 px-5"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan profil
              </button>
            </form>

            <aside className="space-y-4">
              <section className="rounded-[16px] border border-line bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <p className="lx-eyebrow text-muted">
                  Akses cepat
                </p>
                <div className="mt-4 space-y-2.5">
                  <Link
                    href="/tiket"
                    className="type-action flex h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-ink transition-colors hover:bg-subtle"
                  >
                    <Ticket className="h-4 w-4 text-muted" />
                    Tiket saya
                  </Link>
                  {initialUser.role === "user" ? (
                    <Link
                      href="/organizer/daftar"
                      className="type-action flex h-11 items-center gap-2 rounded-full bg-secondary px-4 text-ink transition-colors hover:bg-secondary-hover"
                    >
                      <UserRound className="h-4 w-4" />
                      Daftar jadi organizer
                    </Link>
                  ) : (
                    <Link
                      href={initialUser.role === "admin" ? "/admin" : "/organizer"}
                      className="type-action flex h-11 items-center gap-2 rounded-full bg-secondary px-4 text-ink transition-colors hover:bg-secondary-hover"
                    >
                      <UserRound className="h-4 w-4" />
                      {initialUser.role === "admin" ? "Buka admin review" : "Buka dashboard organizer"}
                    </Link>
                  )}
                </div>
              </section>
              <p className="type-support rounded-[10px] bg-subtle p-4 text-muted">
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
