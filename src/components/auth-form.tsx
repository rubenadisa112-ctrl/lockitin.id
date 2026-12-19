"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { interests as allInterests } from "@/lib/data";
import type { Interest } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AuthForm({
  next,
  reason,
}: {
  next: string | null;
  reason?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selected, setSelected] = useState<Interest[]>([]);
  const [error, setError] = useState(
    reason === "konfigurasi"
      ? "Konfigurasi Supabase belum tersedia. Hubungi admin agar env diisi terlebih dahulu."
      : "",
  );
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setError("");
    setInfo("");
  }

  function toggleInterest(interest: Interest) {
    setError("");
    setSelected((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setInfo("");

    if (mode === "register") {
      if (name.trim().length < 2) {
        setError("Nama minimal 2 karakter.");
        return;
      }
      if (password.length < 8) {
        setError("Kata sandi minimal 8 karakter.");
        return;
      }
      if (selected.length === 0) {
        setError("Pilih minimal satu minat.");
        return;
      }
    }

    setLoading(true);
    try {
      const response = await fetch(
        mode === "login" ? "/api/auth/login" : "/api/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            mode === "login"
              ? { email: email.trim(), password }
              : {
                  name: name.trim(),
                  email: email.trim(),
                  password,
                  interests: selected,
                },
          ),
        },
      );
      const data = (await response.json().catch(() => null)) as
        | { error?: string; message?: string; pendingConfirmation?: boolean }
        | null;

      if (!response.ok) {
        setError(data?.error ?? "Permintaan gagal. Coba lagi.");
        return;
      }

      if (data?.pendingConfirmation) {
        setInfo(data.message ?? "Cek email untuk konfirmasi akun, lalu masuk.");
        setMode("login");
        return;
      }

      router.replace(next ?? "/");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="paper-noise relative overflow-hidden border-b border-line">
          <div className="dot-grid absolute inset-x-0 bottom-0 h-48 opacity-40" />
          <div className="relative mx-auto grid max-w-[1120px] gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-16">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                Akun lockitin
              </p>
              <h1 className="mt-3 max-w-[480px] font-display text-[52px] leading-[0.92] tracking-[-0.03em] text-ink sm:text-[64px]">
                {mode === "login" ? "Masuk, lalu amankan kursimu." : "Daftar dan pilih minatmu."}
              </h1>
              <p className="mt-5 max-w-[440px] text-sm leading-7 text-muted">
                Pakai email dan kata sandi. Setelah masuk, kamu bisa menyimpan minat, checkout
                dengan e-tiket, dan melihat tiket di satu tempat.
              </p>
              <div className="mt-7 space-y-3 text-sm text-ink/80">
                {[
                  "Kursi terkunci aman di server, bukan di browser.",
                  "E-tiket tersimpan di akunmu dan siap di-check-in.",
                  "Organizer mengelola event dari dashboard masing-masing.",
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={3} />
                    {item}
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-[30px] border border-line bg-paper p-5 shadow-[0_28px_70px_-48px_rgba(61,48,43,0.55)] sm:p-7">
              <div className="flex w-fit gap-1 rounded-full border border-line bg-subtle p-1">
                {(
                  [
                    { id: "login", label: "Masuk" },
                    { id: "register", label: "Daftar baru" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchMode(item.id)}
                    className={cn(
                      "h-9 rounded-full px-4 text-xs font-bold transition-colors",
                      mode === item.id
                        ? "bg-primary text-on-primary"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="mt-6">
                <div className="grid gap-4">
                  {mode === "register" ? (
                    <label className="block">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                        <User className="h-3.5 w-3.5 text-accent" />
                        Nama
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Contoh: Ayu Lestari"
                        autoComplete="name"
                        className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                      />
                    </label>
                  ) : null}
                  <label className="block">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                      <Mail className="h-3.5 w-3.5 text-accent" />
                      Email
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="nama@email.com"
                      autoComplete="email"
                      className="mt-2 h-12 w-full rounded-2xl border border-field-border bg-field px-4 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                    />
                  </label>
                  <label className="block">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                      <LockKeyhole className="h-3.5 w-3.5 text-accent" />
                      Kata sandi
                    </span>
                    <div className="relative mt-2">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={mode === "register" ? 8 : 1}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder={mode === "register" ? "Minimal 8 karakter" : "Kata sandi kamu"}
                        autoComplete={mode === "login" ? "current-password" : "new-password"}
                        className="h-12 w-full rounded-2xl border border-field-border bg-field px-4 pr-12 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-muted hover:bg-subtle hover:text-ink"
                        aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </label>
                </div>

                {mode === "register" ? (
                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-bold text-ink">Minat kamu</p>
                      <span className="text-[11px] font-semibold text-muted">
                        Boleh pilih lebih dari satu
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
                ) : null}

                {error ? (
                  <p className="mt-4 rounded-xl bg-danger-soft px-3.5 py-2.5 text-xs font-bold text-danger-text">
                    {error}
                  </p>
                ) : null}
                {info ? (
                  <p className="mt-4 rounded-xl bg-secondary px-3.5 py-2.5 text-xs font-bold text-accent">
                    {info}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-on-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {mode === "login" ? "Masuk" : "Daftar dan simpan minat"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <p className="mt-4 text-center text-[11px] leading-5 text-muted">
                Ingin jadi organizer?{" "}
                <Link href="/organizer/daftar" className="font-bold text-accent underline">
                  Buka pendaftaran organizer
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
