"use client";

import { FormEvent, useEffect, useState } from "react";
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
import { useDemo } from "@/components/demo-provider";
import { DEMO_MODE, roleHome } from "@/lib/config";
import { interests as allInterests } from "@/lib/data";
import type { Interest, Role } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AuthForm({
  next,
  reason,
}: {
  next: string | null;
  reason?: string;
}) {
  const router = useRouter();
  const { hydrated, user, login, register, loginAs, resetDemo } = useDemo();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selected, setSelected] = useState<Interest[]>([]);
  const [error, setError] = useState(
    !DEMO_MODE && reason === "konfigurasi"
      ? "Konfigurasi Supabase belum tersedia. Hubungi admin agar env diisi terlebih dahulu."
      : "",
  );
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || !user) return;
    router.replace(next ?? roleHome(user.role));
  }, [hydrated, next, router, user]);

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

  function handleDemo(role: Role) {
    setError("");
    const result = loginAs(role);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.replace(next ?? roleHome(result.user.role));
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
      const result =
        mode === "login"
          ? login(email.trim(), password)
          : register({
              name: name.trim(),
              email: email.trim(),
              password,
              interests: selected,
            });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      router.replace(next ?? roleHome(result.user.role));
    } catch {
      setError("Permintaan gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-line bg-cream">
          <div className="relative mx-auto grid max-w-[1120px] gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 lg:py-20">
            <div>
              <p className="lx-eyebrow text-muted">
                Akun lockitin
              </p>
              <h1 className="type-h1 mt-4 max-w-[500px] tracking-[-0.04em] text-ink">
                {mode === "login" ? "Masuk, lalu amankan kursimu." : "Daftar dan pilih minatmu."}
              </h1>
              <p className="type-body mt-5 max-w-[460px] text-muted">
                Pakai email dan kata sandi. Setelah masuk, kamu bisa menyimpan minat, checkout
                dengan e-tiket, dan melihat tiket di satu tempat.
              </p>
              <div className="type-support mt-8 space-y-3.5 text-ink/80">
                {[
                  "Simulasi penguncian kursi untuk keperluan demo.",
                  "E-tiket tersimpan di akunmu dan siap di-check-in.",
                  "Organizer mengelola event dari dashboard masing-masing.",
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" strokeWidth={2.5} />
                    {item}
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-[16px] border border-line bg-paper p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_22px_48px_-34px_rgba(0,0,0,0.22)] sm:p-8">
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
                      "type-action h-9 rounded-full px-4 transition-colors",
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
                      <span className="type-label flex items-center gap-1.5 text-ink">
                        <User className="h-3.5 w-3.5 text-muted" />
                        Nama
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Contoh: Ayu Lestari"
                        autoComplete="name"
                        className="lx-input mt-2 h-12 px-4"
                      />
                    </label>
                  ) : null}
                  <label className="block">
                    <span className="type-label flex items-center gap-1.5 text-ink">
                      <Mail className="h-3.5 w-3.5 text-muted" />
                      Email
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="nama@email.com"
                      autoComplete="email"
                      className="lx-input mt-2 h-12 px-4"
                    />
                  </label>
                  <label className="block">
                    <span className="type-label flex items-center gap-1.5 text-ink">
                      <LockKeyhole className="h-3.5 w-3.5 text-muted" />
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
                        className="lx-input h-12 px-4 pr-12"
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
                      <p className="type-label text-ink">Minat kamu</p>
                      <span className="type-label text-muted">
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
                ) : null}

                {error ? (
                  <p className="type-label mt-4 rounded-[8px] bg-danger-soft px-3.5 py-2.5 text-danger-text">
                    {error}
                  </p>
                ) : null}
                {info ? (
                  <p className="type-label mt-4 rounded-[8px] bg-[#c1fbd4] px-3.5 py-2.5 text-[#0a5c2b]">
                    {info}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="lx-btn lx-btn-primary mt-6 h-12 w-full px-5"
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

              <div className="mt-6 rounded-[12px] border border-dashed border-line bg-subtle p-4">
                <p className="type-label text-ink">
                  Mode Demo (Tanpa Database)
                </p>
                <p className="type-support mt-1 text-muted">
                  Login instan tanpa Supabase. Data tersimpan di localStorage browser.
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemo("user")}
                    className="type-action h-10 rounded-xl border border-line bg-paper text-ink transition-colors hover:bg-secondary/40"
                  >
                    Peserta
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemo("organizer")}
                    className="type-action h-10 rounded-xl border border-line bg-paper text-ink transition-colors hover:bg-secondary/40"
                  >
                    Organizer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemo("admin")}
                    className="type-action h-10 rounded-xl border border-line bg-paper text-ink transition-colors hover:bg-secondary/40"
                  >
                    Admin
                  </button>
                </div>
                <button
                  type="button"
                  onClick={resetDemo}
                  className="type-action mt-2 h-9 w-full rounded-xl border border-line bg-paper text-xs text-muted transition-colors hover:bg-subtle hover:text-ink"
                >
                  Reset data demo
                </button>
              </div>

              <p className="type-support mt-4 text-center text-muted">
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
