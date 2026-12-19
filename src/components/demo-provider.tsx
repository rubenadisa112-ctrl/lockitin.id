"use client";

import {
  createContext,
  FormEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Sparkles, User, X } from "lucide-react";
import {
  ACTIVE_ORGANIZER_ID,
  events as seedEvents,
  interests as allInterests,
  organizers,
} from "@/lib/data";
import { BOOST, getPlanQuota } from "@/lib/plans";
import type {
  DemoUser,
  EventItem,
  Interest,
  Organizer,
  PlanName,
} from "@/lib/types";
import { cn, formatIDR } from "@/lib/utils";

type AuthMode = "login" | "edit";
type BoosterType = "highlight" | "banner";
type BoosterResult = { ok: boolean; message: string };

type DemoContextValue = {
  user: DemoUser | null;
  events: EventItem[];
  plan: PlanName;
  activeOrganizer: Organizer;
  activeOrganizerId: string;
  highlightCredits: number;
  bannerCredits: number;
  forYouRequest: number;
  authOpen: boolean;
  authMode: AuthMode;
  openAuth: (mode?: AuthMode, redirectTo?: string) => void;
  closeAuth: () => void;
  login: (user: DemoUser) => void;
  updateProfile: (user: DemoUser) => void;
  logout: () => void;
  changePlan: (plan: PlanName) => void;
  activateBooster: (
    eventId: string,
    type: BoosterType,
    extraInterest?: Interest | "",
  ) => BoosterResult;
  submitEvent: (event: EventItem) => void;
  approveEvent: (eventId: string) => void;
  rejectEvent: (eventId: string) => void;
  bulkApprove: (eventIds: string[]) => void;
  showToast: (message: string) => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

const initialOrganizer = organizers.find(
  (organizer) => organizer.id === ACTIVE_ORGANIZER_ID,
)!;
const initialQuota = getPlanQuota(initialOrganizer.plan);

export function DemoProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<DemoUser | null>(null);
  const [events, setEvents] = useState<EventItem[]>(() =>
    seedEvents.map((event) => ({
      ...event,
      targetInterests: [...event.targetInterests],
    })),
  );
  const [plan, setPlan] = useState<PlanName>(initialOrganizer.plan);
  const [highlightCredits, setHighlightCredits] = useState(initialQuota.highlight);
  const [bannerCredits, setBannerCredits] = useState(initialQuota.banner);
  const [forYouRequest, setForYouRequest] = useState(0);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [pendingRedirect, setPendingRedirect] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openAuth = useCallback((mode: AuthMode = "login", redirectTo?: string) => {
    setAuthMode(mode);
    setPendingRedirect(redirectTo ?? null);
    setAuthOpen(true);
  }, []);

  const closeAuth = useCallback(() => {
    setAuthOpen(false);
    setPendingRedirect(null);
  }, []);

  const login = useCallback(
    (nextUser: DemoUser) => {
      const redirect = pendingRedirect;
      setUser(nextUser);
      setForYouRequest((value) => value + 1);
      setAuthOpen(false);
      setPendingRedirect(null);
      setToast("Minatmu tersimpan.");
      if (redirect) router.push(redirect);
    },
    [pendingRedirect, router],
  );

  const updateProfile = useCallback((nextUser: DemoUser) => {
    setUser(nextUser);
    setForYouRequest((value) => value + 1);
    setAuthOpen(false);
    setToast("Minatmu tersimpan.");
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setAuthOpen(false);
    setPendingRedirect(null);
    setToast("Kamu sudah keluar.");
  }, []);

  const changePlan = useCallback(
    (nextPlan: PlanName) => {
      if (nextPlan === plan) return;
      const quota = getPlanQuota(nextPlan);
      setPlan(nextPlan);
      setHighlightCredits(quota.highlight);
      setBannerCredits(quota.banner);
      setToast(`Paket ${nextPlan} aktif. Kuota booster sudah disesuaikan.`);
    },
    [plan],
  );

  const activateBooster = useCallback(
    (
      eventId: string,
      type: BoosterType,
      extraInterest: Interest | "" = "",
    ): BoosterResult => {
      if (plan === "Starter") {
        return {
          ok: false,
          message: "Paket Starter tidak bisa memasang iklan. Upgrade ke Pro atau Business.",
        };
      }

      const event = events.find((item) => item.id === eventId);
      if (!event || event.status !== "live") {
        return { ok: false, message: "Pilih acara yang sedang tayang." };
      }

      if (type === "highlight" && event.highlight) {
        return { ok: false, message: "Acara ini sudah berstatus Sorotan." };
      }

      if (type === "banner" && event.banner) {
        return { ok: false, message: "Acara ini sudah terpasang sebagai banner." };
      }

      const isFree = type === "highlight" ? highlightCredits > 0 : bannerCredits > 0;
      const price = BOOST[type];
      const target =
        type === "banner"
          ? [
              event.category,
              ...(plan === "Business" &&
              extraInterest &&
              extraInterest !== event.category
                ? [extraInterest]
                : []),
            ]
          : event.targetInterests;

      if (type === "highlight") {
        if (isFree) setHighlightCredits((value) => Math.max(0, value - 1));
      } else if (isFree) {
        setBannerCredits((value) => Math.max(0, value - 1));
      }

      setEvents((current) =>
        current.map((item) => {
          if (item.id !== eventId) return item;
          if (type === "highlight") return { ...item, highlight: true };
          return {
            ...item,
            banner: true,
            targetInterests: target,
          };
        }),
      );

      const label = type === "highlight" ? "Highlight" : "Banner";
      setToast(
        isFree
          ? `${label} gratis aktif untuk ${event.title}.`
          : `${label} aktif untuk ${event.title}. Biaya ${formatIDR(price)} disimulasikan.`,
      );

      return {
        ok: true,
        message: isFree ? `${label} gratis aktif.` : `${label} aktif dengan biaya demo.`,
      };
    },
    [bannerCredits, events, highlightCredits, plan],
  );

  const submitEvent = useCallback((event: EventItem) => {
    setEvents((current) => [...current, event]);
    setToast("Acara masuk antrean review admin.");
  }, []);

  const approveEvent = useCallback((eventId: string) => {
    setEvents((current) =>
      current.map((event) =>
        event.id === eventId ? { ...event, status: "live" } : event,
      ),
    );
    setToast("Acara disetujui dan tayang.");
  }, []);

  const rejectEvent = useCallback((eventId: string) => {
    setEvents((current) =>
      current.map((event) =>
        event.id === eventId ? { ...event, status: "rejected" } : event,
      ),
    );
    setToast("Acara ditolak.");
  }, []);

  const bulkApprove = useCallback((eventIds: string[]) => {
    if (eventIds.length === 0) return;
    setEvents((current) =>
      current.map((event) =>
        eventIds.includes(event.id) ? { ...event, status: "live" } : event,
      ),
    );
    setToast(`${eventIds.length} acara lolos otomatis disetujui.`);
  }, []);

  const activeOrganizer = useMemo<Organizer>(
    () => ({
      ...initialOrganizer,
      plan,
    }),
    [plan],
  );

  const value = useMemo<DemoContextValue>(
    () => ({
      user,
      events,
      plan,
      activeOrganizer,
      activeOrganizerId: ACTIVE_ORGANIZER_ID,
      highlightCredits,
      bannerCredits,
      forYouRequest,
      authOpen,
      authMode,
      openAuth,
      closeAuth,
      login,
      updateProfile,
      logout,
      changePlan,
      activateBooster,
      submitEvent,
      approveEvent,
      rejectEvent,
      bulkApprove,
      showToast,
    }),
    [
      activateBooster,
      activeOrganizer,
      approveEvent,
      authMode,
      authOpen,
      bannerCredits,
      bulkApprove,
      changePlan,
      closeAuth,
      events,
      forYouRequest,
      highlightCredits,
      login,
      logout,
      openAuth,
      plan,
      rejectEvent,
      showToast,
      submitEvent,
      updateProfile,
      user,
    ],
  );

  return (
    <DemoContext.Provider value={value}>
      {children}
      {authOpen ? (
        <AuthDialog
          key={`${authMode}:${user?.email ?? "guest"}:${user?.interests.join(",") ?? ""}`}
        />
      ) : null}
      {toast ? (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[80] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-paper/10 bg-ink px-4 py-3 text-sm font-bold text-paper shadow-[0_20px_60px_-20px_rgba(18,56,42,0.7)]"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sun text-ink">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          {toast}
        </div>
      ) : null}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemo harus dipakai di dalam DemoProvider.");
  }
  return context;
}

function AuthDialog() {
  const {
    user,
    authMode,
    closeAuth,
    login,
    updateProfile,
  } = useDemo();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [selected, setSelected] = useState<Interest[]>(
    user?.interests ?? [],
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAuth();
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [closeAuth]);

  function toggleInterest(interest: Interest) {
    setError("");
    setSelected((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes("@")) {
      setError("Isi nama dan email yang valid.");
      return;
    }
    if (selected.length === 0) {
      setError("Pilih minimal satu minat.");
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      interests: selected,
    };

    if (authMode === "edit") {
      updateProfile(payload);
    } else {
      login(payload);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeAuth();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-dialog-title"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-line bg-cream p-5 shadow-[0_35px_100px_-30px_rgba(18,37,31,0.65)] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-coral">
              {authMode === "edit" ? "Preferensi kamu" : "Selamat datang"}
            </p>
            <h2
              id="auth-dialog-title"
              className="mt-2 font-display text-[38px] leading-[0.95] tracking-[-0.03em] text-ink sm:text-[44px]"
            >
              {authMode === "edit" ? "Ubah minatmu." : "Masuk dan pilih minatmu."}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Cukup nama, email, dan satu klik minat. Tanpa kata sandi untuk demo ini.
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuth}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors hover:bg-mist"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <div className="grid gap-4">
            <label className="block">
              <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <User className="h-3.5 w-3.5 text-forest" />
                Nama
              </span>
              <input
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                placeholder="Contoh: Ayu Lestari"
                autoComplete="name"
                className="mt-2 h-12 w-full rounded-2xl border border-line bg-paper px-4 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-forest"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-ink">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                placeholder="nama@email.com"
                autoComplete="email"
                className="mt-2 h-12 w-full rounded-2xl border border-line bg-paper px-4 text-sm font-medium text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-forest"
              />
            </label>
          </div>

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
                        ? "border-forest bg-forest text-paper"
                        : "border-line bg-paper text-ink/75 hover:border-forest/40 hover:bg-sage/50",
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
            <p className="mt-4 rounded-xl bg-coral-soft px-3.5 py-2.5 text-xs font-bold text-[#8f3823]">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-paper shadow-[0_4px_0_#12382a] transition-all hover:-translate-y-0.5 hover:bg-forest active:translate-y-0 active:shadow-none"
          >
            <Sparkles className="h-4 w-4" />
            {authMode === "edit" ? "Simpan minat" : "Masuk dan simpan minat"}
          </button>

          <p className="mt-3 text-center text-[11px] leading-5 text-muted">
            Data demo hanya tersimpan di memori browser dan hilang saat halaman dimuat ulang.
          </p>
        </form>
      </div>
    </div>
  );
}
