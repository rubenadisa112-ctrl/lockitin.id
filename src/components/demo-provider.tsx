"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getPlanQuota } from "@/lib/plans";
import type {
  AuthUser,
  EventItem,
  Interest,
  Organizer,
  OrganizerApplication,
  PlanName,
} from "@/lib/types";
import type { AppData } from "@/lib/db";

type AuthMode = "login" | "edit";
type BoosterType = "highlight" | "banner";
type BoosterResult = { ok: boolean; message: string };
type SubmitResult = { ok: boolean; message: string; event?: EventItem };

type DemoContextValue = {
  user: AuthUser | null;
  events: EventItem[];
  organizers: Organizer[];
  applications: OrganizerApplication[];
  plan: PlanName;
  activeOrganizer: Organizer;
  activeOrganizerId: string;
  highlightCredits: number;
  bannerCredits: number;
  forYouRequest: number;
  openAuth: (mode?: AuthMode, redirectTo?: string) => void;
  logout: () => void;
  changePlan: (plan: PlanName) => void;
  activateBooster: (
    eventId: string,
    type: BoosterType,
    extraInterest?: Interest | "",
  ) => Promise<BoosterResult>;
  submitEvent: (event: EventItem) => Promise<SubmitResult>;
  approveEvent: (eventId: string) => void;
  rejectEvent: (eventId: string) => void;
  bulkApprove: (eventIds: string[]) => void;
  showToast: (message: string) => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({
  initialData,
  children,
}: {
  initialData: AppData;
  children: ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(initialData.session?.user ?? null);
  const [events, setEvents] = useState<EventItem[]>(initialData.events);
  const [organizers, setOrganizers] = useState<Organizer[]>(initialData.organizers);
  const [applications, setApplications] = useState<OrganizerApplication[]>(
    initialData.applications,
  );
  const [forYouRequest, setForYouRequest] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [syncedData, setSyncedData] = useState(initialData);

  if (syncedData !== initialData) {
    setSyncedData(initialData);
    setUser(initialData.session?.user ?? null);
    setEvents(initialData.events);
    setOrganizers(initialData.organizers);
    setApplications(initialData.applications);
  }

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openAuth = useCallback(
    (mode: AuthMode = "login", redirectTo?: string) => {
      if (mode === "edit" && user) {
        router.push("/profil");
        return;
      }
      const next = redirectTo ?? window.location.pathname + window.location.search;
      router.push(`/masuk?next=${encodeURIComponent(next)}`);
    },
    [router, user],
  );

  const logout = useCallback(() => {
    void (async () => {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
      setUser(null);
      setForYouRequest((value) => value + 1);
      setEvents((current) => current.filter((event) => event.status === "live"));
      showToast("Kamu sudah keluar.");
      router.push("/");
      router.refresh();
    })();
  }, [router, showToast]);

  const activeOrganizerId = initialData.activeOrganizerId;
  const activeOrganizer = useMemo<Organizer>(() => {
    const found = organizers.find((organizer) => organizer.id === activeOrganizerId);
    return (
      found ?? {
        id: activeOrganizerId || "org-dapur-pasar",
        name: "Organizer lockitin",
        handle: "@lockitin",
        plan: "Gratis",
        kycStatus: "unverified",
        trustLevel: 0,
        highlightCredits: 0,
        bannerCredits: 0,
      }
    );
  }, [activeOrganizerId, organizers]);
  const plan = activeOrganizer.plan;
  const highlightCredits = activeOrganizer.highlightCredits ?? 0;
  const bannerCredits = activeOrganizer.bannerCredits ?? 0;

  const changePlan = useCallback(
    (nextPlan: PlanName) => {
      if (nextPlan === plan) return;
      const quota = getPlanQuota(nextPlan);
      const previous = activeOrganizer;
      setOrganizers((current) =>
        current.map((organizer) =>
          organizer.id === activeOrganizerId
            ? {
                ...organizer,
                plan: nextPlan,
                highlightCredits: quota.highlight,
                bannerCredits: quota.banner,
              }
            : organizer,
        ),
      );

      void (async () => {
        try {
          const response = await fetch("/api/organizer/plan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ plan: nextPlan }),
          });
          const data = (await response.json().catch(() => null)) as
            | { error?: string; message?: string }
            | null;
          if (!response.ok) {
            setOrganizers((current) =>
              current.map((organizer) =>
                organizer.id === activeOrganizerId ? previous : organizer,
              ),
            );
            showToast(data?.error ?? "Paket gagal diubah.");
            return;
          }
          showToast(data?.message ?? `Paket ${nextPlan} aktif.`);
          router.refresh();
        } catch {
          setOrganizers((current) =>
            current.map((organizer) =>
              organizer.id === activeOrganizerId ? previous : organizer,
            ),
          );
          showToast("Paket gagal diubah.");
        }
      })();
    },
    [activeOrganizer, activeOrganizerId, plan, router, showToast],
  );

  const activateBooster = useCallback(
    async (
      eventId: string,
      type: BoosterType,
      extraInterest: Interest | "" = "",
    ): Promise<BoosterResult> => {
      if (plan === "Gratis") {
        return {
          ok: false,
          message: "Paket Gratis tidak bisa memasang iklan. Upgrade ke Pro atau Business.",
        };
      }

      try {
        const response = await fetch("/api/organizer/boosters", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventId, type, extraInterest }),
        });
        const data = (await response.json().catch(() => null)) as
          | {
              error?: string;
              message?: string;
              highlight?: boolean;
              banner?: boolean;
              targetInterests?: Interest[];
              highlightCredits?: number;
              bannerCredits?: number;
            }
          | null;
        if (!response.ok || !data) {
          return { ok: false, message: data?.error ?? "Booster gagal diaktifkan." };
        }

        setEvents((current) =>
          current.map((item) => {
            if (item.id !== eventId) return item;
            if (type === "highlight") return { ...item, highlight: true };
            return {
              ...item,
              banner: true,
              targetInterests: data.targetInterests ?? item.targetInterests,
            };
          }),
        );
        setOrganizers((current) =>
          current.map((organizer) =>
            organizer.id === activeOrganizerId
              ? {
                  ...organizer,
                  highlightCredits:
                    data.highlightCredits ?? organizer.highlightCredits,
                  bannerCredits: data.bannerCredits ?? organizer.bannerCredits,
                }
              : organizer,
          ),
        );

        const label = type === "highlight" ? "Highlight" : "Banner";
        const message = data.message ?? `${label} aktif untuk event.`;
        showToast(message);
        router.refresh();
        return { ok: true, message };
      } catch {
        return { ok: false, message: `${type === "highlight" ? "Highlight" : "Banner"} gagal diaktifkan.` };
      }
    },
    [activeOrganizerId, plan, router, showToast],
  );

  const submitEvent = useCallback(
    async (event: EventItem): Promise<SubmitResult> => {
      try {
        const response = await fetch("/api/organizer/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: event.title,
            tagline: event.tagline,
            description: event.description,
            category: event.category,
            area: event.area,
            venue: event.venue,
            date: event.date.slice(0, 10),
            time: event.date.slice(11, 16),
            endTime: event.endTime,
            capacity: event.capacity,
            price: event.price,
            schedule: event.schedule,
          }),
        });
        const data = (await response.json().catch(() => null)) as
          | { event?: EventItem; error?: string; organizer?: Organizer }
          | null;
        if (!response.ok || !data?.event) {
          const message = data?.error ?? "Event gagal dikirim.";
          showToast(message);
          return { ok: false, message };
        }
        const saved = data.event;
        setEvents((current) => [saved, ...current]);
        if (data.organizer) {
          setOrganizers((current) =>
            current.map((organizer) =>
              organizer.id === data.organizer?.id ? data.organizer! : organizer,
            ),
          );
        }
        showToast("Acara masuk antrean review admin.");
        router.refresh();
        return { ok: true, message: "Acara masuk antrean review admin.", event: saved };
      } catch {
        const message = "Event gagal dikirim.";
        showToast(message);
        return { ok: false, message };
      }
    },
    [router, showToast],
  );

  const approveEvent = useCallback(
    (eventId: string) => {
      setEvents((current) =>
        current.map((event) =>
          event.id === eventId ? { ...event, status: "live" } : event,
        ),
      );
      showToast("Acara disetujui dan tayang.");
      void fetch("/api/admin/events", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, action: "approve" }),
      }).then(async (response) => {
        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as { error?: string } | null;
          setEvents((current) =>
            current.map((event) =>
              event.id === eventId ? { ...event, status: "review" } : event,
            ),
          );
          showToast(data?.error ?? "Acara gagal disetujui.");
          return;
        }
        router.refresh();
      }).catch(() => {
        setEvents((current) =>
          current.map((event) =>
            event.id === eventId ? { ...event, status: "review" } : event,
          ),
        );
        showToast("Acara gagal disetujui.");
      });
    },
    [router, showToast],
  );

  const rejectEvent = useCallback(
    (eventId: string) => {
      setEvents((current) =>
        current.map((event) =>
          event.id === eventId ? { ...event, status: "rejected" } : event,
        ),
      );
      showToast("Acara ditolak.");
      void fetch("/api/admin/events", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, action: "reject" }),
      }).then(async (response) => {
        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as { error?: string } | null;
          setEvents((current) =>
            current.map((event) =>
              event.id === eventId ? { ...event, status: "review" } : event,
            ),
          );
          showToast(data?.error ?? "Acara gagal ditolak.");
          return;
        }
        router.refresh();
      }).catch(() => {
        setEvents((current) =>
          current.map((event) =>
            event.id === eventId ? { ...event, status: "review" } : event,
          ),
        );
        showToast("Acara gagal ditolak.");
      });
    },
    [router, showToast],
  );

  const bulkApprove = useCallback(
    (eventIds: string[]) => {
      if (eventIds.length === 0) return;
      setEvents((current) =>
        current.map((event) =>
          eventIds.includes(event.id) ? { ...event, status: "live" } : event,
        ),
      );
      showToast(`${eventIds.length} acara lolos otomatis disetujui.`);
      void fetch("/api/admin/events", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventIds }),
      }).then(async (response) => {
        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as { error?: string } | null;
          setEvents((current) =>
            current.map((event) =>
              eventIds.includes(event.id) ? { ...event, status: "review" } : event,
            ),
          );
          showToast(data?.error ?? "Bulk approve gagal.");
          return;
        }
        router.refresh();
      }).catch(() => {
        setEvents((current) =>
          current.map((event) =>
            eventIds.includes(event.id) ? { ...event, status: "review" } : event,
          ),
        );
        showToast("Bulk approve gagal.");
      });
    },
    [router, showToast],
  );

  const value = useMemo<DemoContextValue>(
    () => ({
      user,
      events,
      organizers,
      applications,
      plan,
      activeOrganizer,
      activeOrganizerId,
      highlightCredits,
      bannerCredits,
      forYouRequest,
      openAuth,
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
      activeOrganizerId,
      applications,
      approveEvent,
      bannerCredits,
      bulkApprove,
      changePlan,
      events,
      forYouRequest,
      highlightCredits,
      logout,
      openAuth,
      organizers,
      plan,
      rejectEvent,
      showToast,
      submitEvent,
      user,
    ],
  );

  return (
    <DemoContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[80] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-on-inverse/10 bg-inverse px-4 py-3 text-sm font-bold text-on-inverse shadow-[0_20px_60px_-20px_rgba(0,0,0,0.5)]"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-ink">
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
