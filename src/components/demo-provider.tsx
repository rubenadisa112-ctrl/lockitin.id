"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getPlanQuota } from "@/lib/plans";
import { DEMO_MODE } from "@/lib/config";
import type { AppData } from "@/lib/db";
import {
  STORAGE_KEYS,
  clearDemoStore,
  makeId,
  makeTicketCode,
  readStoreNullable,
  writeStore,
} from "@/lib/demo-store";
import {
  clearSession,
  getSession,
  loginAs as demoLoginAs,
  login as demoLogin,
  register as demoRegister,
  resetDemoAuth,
  saveSession,
  updateAccount,
  type AuthResult,
  type RegisterInput,
} from "@/lib/demo-auth";
import type {
  AuthUser,
  EventItem,
  EventReview,
  Interest,
  Organizer,
  OrganizerApplication,
  PlanName,
  Role,
  TicketRecord,
  TrustLevel,
} from "@/lib/types";

type AuthMode = "login" | "edit";
type BoosterType = "highlight" | "banner";
type BoosterResult = { ok: boolean; message: string };
type SubmitResult = { ok: boolean; message: string; event?: EventItem };

type SeatLock = {
  id: string;
  eventId: string;
  userId: string;
  quantity: number;
  status: "active" | "confirmed" | "released";
  expiresAt: number;
};

export type SeatLockResult =
  | { ok: true; id: string; expiresAt: string; remaining: number }
  | { ok: false; error: string };

export type ConfirmSeatResult =
  | {
      ok: true;
      orderId: string;
      tickets: Array<{ id: string; ticketCode: string }>;
    }
  | { ok: false; error: string; status?: number };

export type CheckInResult =
  | { ok: true; ticket: TicketRecord; event: EventItem }
  | { ok: false; error: string };

export type ActionResult = { ok: boolean; message: string };

export type ApplyOrganizerInput = {
  communityName: string;
  handle: string;
  instagram: string;
};

type DemoContextValue = {
  hydrated: boolean;
  user: AuthUser | null;
  events: EventItem[];
  organizers: Organizer[];
  applications: OrganizerApplication[];
  tickets: TicketRecord[];
  reviews: EventReview[];
  plan: PlanName;
  activeOrganizer: Organizer;
  activeOrganizerId: string;
  highlightCredits: number;
  bannerCredits: number;
  forYouRequest: number;
  openAuth: (mode?: AuthMode, redirectTo?: string) => void;
  login: (email: string, password: string) => AuthResult;
  register: (input: RegisterInput) => AuthResult;
  loginAs: (role: Role, name?: string, email?: string) => AuthResult;
  isDemoMode: boolean;
  logout: () => void;
  resetDemo: () => void;
  changePlan: (plan: PlanName) => void;
  activateBooster: (
    eventId: string,
    type: BoosterType,
    extraInterest?: Interest | "",
  ) => Promise<BoosterResult>;
  submitEvent: (event: EventItem) => Promise<SubmitResult>;
  updateEvent: (event: EventItem) => ActionResult;
  deleteEvent: (eventId: string) => void;
  approveEvent: (eventId: string) => void;
  rejectEvent: (eventId: string) => void;
  bulkApprove: (eventIds: string[]) => void;
  applyOrganizer: (input: ApplyOrganizerInput) => ActionResult;
  decideApplication: (applicationId: string, approve: boolean) => ActionResult;
  verifyOrganizer: (organizerId: string) => void;
  setTrustLevel: (organizerId: string, level: TrustLevel) => void;
  saveProfile: (input: { name: string; interests: Interest[] }) => ActionResult;
  createSeatLock: (eventId: string, quantity: number) => SeatLockResult;
  releaseSeatLock: (lockId: string) => void;
  confirmSeatLock: (
    lockId: string,
    attendee: { attendeeName: string; attendeeEmail: string; attendeePhone: string },
  ) => ConfirmSeatResult;
  checkInTicket: (code: string) => CheckInResult;
  submitReview: (
    eventSlug: string,
    rating: number,
    comment: string,
  ) => ActionResult;
  showToast: (message: string) => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

const DEMO_ORGANIZER_HANDLE = "@lockitin-demo";
const DEMO_ORGANIZER_ID = "org-lockitin-demo";

export function DemoProvider({
  initialData,
  children,
}: {
  initialData: AppData;
  children: ReactNode;
}) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [events, setEvents] = useState<EventItem[]>(initialData.events);
  const [organizers, setOrganizers] = useState<Organizer[]>(initialData.organizers);
  const [applications, setApplications] = useState<OrganizerApplication[]>(
    initialData.applications,
  );
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [reviews, setReviews] = useState<EventReview[]>([]);
  const [activeOrganizerId, setActiveOrganizerId] = useState<string>(
    initialData.activeOrganizerId,
  );
  const [forYouRequest, setForYouRequest] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const lockRef = useRef<SeatLock[]>([]);

  // Hydrate dari localStorage setelah mount (hindari hydration mismatch).
  useEffect(() => {
    function hydrate() {
      const storedUser = getSession();
      const storedEvents = readStoreNullable<EventItem[]>(STORAGE_KEYS.events);
      const storedOrganizers = readStoreNullable<Organizer[]>(STORAGE_KEYS.organizers);
      const storedApplications = readStoreNullable<OrganizerApplication[]>(
        STORAGE_KEYS.applications,
      );
      const storedTickets = readStoreNullable<TicketRecord[]>(STORAGE_KEYS.tickets);
      const storedReviews = readStoreNullable<EventReview[]>(STORAGE_KEYS.reviews);
      const storedActive = readStoreNullable<string>(STORAGE_KEYS.activeOrganizerId);

      setUser(storedUser);
      if (Array.isArray(storedEvents) && storedEvents.length > 0) setEvents(storedEvents);
      if (Array.isArray(storedOrganizers) && storedOrganizers.length > 0) setOrganizers(storedOrganizers);
      if (Array.isArray(storedApplications)) setApplications(storedApplications);
      if (Array.isArray(storedTickets)) setTickets(storedTickets);
      if (Array.isArray(storedReviews)) setReviews(storedReviews);

      if (storedActive) {
        setActiveOrganizerId(storedActive);
      } else if (storedUser?.organizerId) {
        setActiveOrganizerId(storedUser.organizerId);
      }

      setHydrated(true);
    }
    hydrate();
  }, []);

  // Persist state ke localStorage hanya setelah hidrasi.
  useEffect(() => {
    if (!hydrated) return;
    writeStore(STORAGE_KEYS.events, events);
    writeStore(STORAGE_KEYS.organizers, organizers);
    writeStore(STORAGE_KEYS.applications, applications);
    writeStore(STORAGE_KEYS.tickets, tickets);
    writeStore(STORAGE_KEYS.reviews, reviews);
    writeStore(STORAGE_KEYS.activeOrganizerId, activeOrganizerId);
  }, [
    hydrated,
    events,
    organizers,
    applications,
    tickets,
    reviews,
    activeOrganizerId,
  ]);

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

  const ensureDemoOrganizer = useCallback(
    (organizerUser: AuthUser): Organizer => {
      const existing =
        organizers.find((item) => item.handle === DEMO_ORGANIZER_HANDLE) ??
        organizers.find((item) => item.id === organizerUser.organizerId);
      if (existing) {
        if (existing.ownerUserId !== organizerUser.id) {
          const updated = { ...existing, ownerUserId: organizerUser.id };
          setOrganizers((current) =>
            current.map((item) => (item.id === existing.id ? updated : item)),
          );
          return updated;
        }
        return existing;
      }
      const newOrganizer: Organizer = {
        id: DEMO_ORGANIZER_ID,
        name: organizerUser.name || "Organizer Demo",
        handle: DEMO_ORGANIZER_HANDLE,
        plan: "Gratis",
        kycStatus: "verified",
        trustLevel: 0,
        highlightCredits: 0,
        bannerCredits: 0,
        ownerUserId: organizerUser.id,
      };
      setOrganizers((current) => [...current, newOrganizer]);
      return newOrganizer;
    },
    [organizers],
  );

  const finishLogin = useCallback(
    (result: AuthResult, roleForOrganizer?: Role): AuthResult => {
      if (!result.ok) return result;
      let nextUser = result.user;
      if (nextUser.role === "organizer" || roleForOrganizer === "organizer") {
        const organizer = ensureDemoOrganizer(nextUser);
        nextUser = { ...nextUser, organizerId: organizer.id };
        saveSession(nextUser);
        updateAccount(nextUser.id, { organizerId: organizer.id });
        setActiveOrganizerId(organizer.id);
      }
      setUser(nextUser);
      return { ok: true, user: nextUser };
    },
    [ensureDemoOrganizer],
  );

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const result = demoLogin(email, password);
      const finalResult = finishLogin(result);
      if (finalResult.ok) showToast(`Masuk sebagai ${finalResult.user.name}.`);
      return finalResult;
    },
    [finishLogin, showToast],
  );

  const register = useCallback(
    (input: RegisterInput): AuthResult => {
      const result = demoRegister(input);
      const finalResult = finishLogin(result);
      if (finalResult.ok) showToast(`Akun ${finalResult.user.name} siap.`);
      return finalResult;
    },
    [finishLogin, showToast],
  );

  const loginAs = useCallback(
    (role: Role, name?: string, email?: string): AuthResult => {
      const result = demoLoginAs(role);
      if (!result.ok) return result;
      let nextUser = result.user;
      if (name) nextUser = { ...nextUser, name };
      if (email) nextUser = { ...nextUser, email };
      saveSession(nextUser);
      updateAccount(nextUser.id, {
        name: nextUser.name,
        email: nextUser.email,
      });
      const finalResult = finishLogin({ ok: true, user: nextUser }, role);
      if (finalResult.ok) showToast(`Mode demo: masuk sebagai ${role}.`);
      return finalResult;
    },
    [finishLogin, showToast],
  );

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    setForYouRequest((value) => value + 1);
    showToast("Kamu sudah keluar.");
    router.push("/");
  }, [router, showToast]);

  const resetDemo = useCallback(() => {
    clearDemoStore();
    resetDemoAuth();
    clearSession();
    lockRef.current = [];
    setUser(null);
    setEvents(initialData.events);
    setOrganizers(initialData.organizers);
    setApplications(initialData.applications);
    setTickets([]);
    setReviews([]);
    setActiveOrganizerId(initialData.activeOrganizerId);
    setForYouRequest((value) => value + 1);
    showToast("Data demo dikembalikan ke contoh awal.");
    router.push("/");
  }, [initialData, router, showToast]);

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
      showToast(`Paket ${nextPlan} aktif (simulasi).`);
    },
    [activeOrganizerId, plan, showToast],
  );

  const activateBooster = useCallback(
    async (
      eventId: string,
      type: BoosterType,
      extraInterest: Interest | "" = "",
    ): Promise<BoosterResult> => {
      if (plan === "Gratis") {
        const message =
          "Paket Gratis tidak bisa memasang iklan. Upgrade ke Pro atau Business.";
        return { ok: false, message };
      }

      const target = events.find((item) => item.id === eventId);
      if (!target) {
        const message = "Event tidak ditemukan untuk booster.";
        return { ok: false, message };
      }

      const currentOrganizer =
        organizers.find((item) => item.id === activeOrganizerId) ?? activeOrganizer;
      const credits =
        type === "highlight"
          ? currentOrganizer.highlightCredits ?? 0
          : currentOrganizer.bannerCredits ?? 0;

      if (credits > 0) {
        setOrganizers((current) =>
          current.map((organizer) =>
            organizer.id === activeOrganizerId
              ? {
                  ...organizer,
                  highlightCredits:
                    type === "highlight"
                      ? (organizer.highlightCredits ?? 0) - 1
                      : organizer.highlightCredits,
                  bannerCredits:
                    type === "banner"
                      ? (organizer.bannerCredits ?? 0) - 1
                      : organizer.bannerCredits,
                }
              : organizer,
          ),
        );
      }

      setEvents((current) =>
        current.map((item) => {
          if (item.id !== eventId) return item;
          if (type === "highlight") return { ...item, highlight: true };
          return {
            ...item,
            banner: true,
            targetInterests:
              plan === "Business" && extraInterest
                ? Array.from(new Set([...item.targetInterests, extraInterest]))
                : item.targetInterests,
          };
        }),
      );

      const message = `${type === "highlight" ? "Highlight" : "Banner"} aktif untuk event (simulasi).`;
      showToast(message);
      return { ok: true, message };
    },
    [activeOrganizer, activeOrganizerId, events, organizers, plan, showToast],
  );

  const submitEvent = useCallback(
    async (event: EventItem): Promise<SubmitResult> => {
      const saved: EventItem = {
        ...event,
        id: event.id || makeId("evt"),
        status: "live",
      };
      setEvents((current) => {
        const exists = current.some((item) => item.id === saved.id);
        return exists
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...current];
      });
      const message = "Event berhasil dibuat dan langsung tayang (simulasi).";
      showToast(message);
      return { ok: true, message, event: saved };
    },
    [showToast],
  );

  const updateEvent = useCallback(
    (event: EventItem): ActionResult => {
      setEvents((current) =>
        current.map((item) => (item.id === event.id ? event : item)),
      );
      const message = "Event berhasil diperbarui (simulasi).";
      showToast(message);
      return { ok: true, message };
    },
    [showToast],
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      setEvents((current) => current.filter((item) => item.id !== eventId));
      setTickets((current) => current.filter((ticket) => ticket.eventId !== eventId));
      showToast("Event dihapus (simulasi).");
    },
    [showToast],
  );

  const approveEvent = useCallback(
    (eventId: string) => {
      setEvents((current) =>
        current.map((event) =>
          event.id === eventId ? { ...event, status: "live" } : event,
        ),
      );
      showToast("Acara disetujui dan tayang.");
    },
    [showToast],
  );

  const rejectEvent = useCallback(
    (eventId: string) => {
      setEvents((current) =>
        current.map((event) =>
          event.id === eventId ? { ...event, status: "rejected" } : event,
        ),
      );
      showToast("Acara ditolak.");
    },
    [showToast],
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
    },
    [showToast],
  );

  const applyOrganizer = useCallback(
    (input: ApplyOrganizerInput): ActionResult => {
      if (!user) return { ok: false, message: "Masuk terlebih dahulu." };
      const communityName = input.communityName.trim();
      const handle = input.handle.trim();
      if (communityName.length < 2 || handle.length < 2) {
        return { ok: false, message: "Nama komunitas dan handle minimal 2 karakter." };
      }
      const application: OrganizerApplication = {
        id: makeId("app"),
        userId: user.id,
        communityName,
        handle: handle.startsWith("@") ? handle : `@${handle}`,
        instagram: input.instagram.trim(),
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      setApplications((current) => [application, ...current]);
      const message = "Pengajuan organizer dikirim dan menunggu review admin.";
      showToast(message);
      return { ok: true, message };
    },
    [showToast, user],
  );

  const decideApplication = useCallback(
    (applicationId: string, approve: boolean): ActionResult => {
      const application = applications.find((item) => item.id === applicationId);
      if (!application) return { ok: false, message: "Pengajuan tidak ditemukan." };

      setApplications((current) =>
        current.map((item) =>
          item.id === applicationId
            ? { ...item, status: approve ? "approved" : "rejected" }
            : item,
        ),
      );

      if (approve) {
        const newOrganizer: Organizer = {
          id: makeId("org"),
          name: application.communityName,
          handle: application.handle,
          plan: "Gratis",
          kycStatus: "pending",
          trustLevel: 0,
          highlightCredits: 0,
          bannerCredits: 0,
          ownerUserId: application.userId,
        };
        setOrganizers((current) => {
          if (current.some((item) => item.ownerUserId === application.userId)) {
            return current;
          }
          return [...current, newOrganizer];
        });
        updateAccount(application.userId, {
          role: "organizer",
          organizerId: newOrganizer.id,
        });
        if (user && user.id === application.userId) {
          const nextUser: AuthUser = {
            ...user,
            role: "organizer",
            organizerId: newOrganizer.id,
          };
          saveSession(nextUser);
          setUser(nextUser);
          setActiveOrganizerId(newOrganizer.id);
        }
      }

      const message = approve
        ? "Pengajuan organizer disetujui."
        : "Pengajuan organizer ditolak.";
      showToast(message);
      return { ok: true, message };
    },
    [applications, showToast, user],
  );

  const verifyOrganizer = useCallback(
    (organizerId: string) => {
      setOrganizers((current) =>
        current.map((organizer) =>
          organizer.id === organizerId
            ? { ...organizer, kycStatus: "verified" }
            : organizer,
        ),
      );
      showToast("KYC organizer diverifikasi.");
    },
    [showToast],
  );

  const setTrustLevel = useCallback(
    (organizerId: string, level: TrustLevel) => {
      setOrganizers((current) =>
        current.map((organizer) =>
          organizer.id === organizerId
            ? { ...organizer, trustLevel: level }
            : organizer,
        ),
      );
      showToast("Level kepercayaan diperbarui.");
    },
    [showToast],
  );

  const saveProfile = useCallback(
    (input: { name: string; interests: Interest[] }): ActionResult => {
      if (!user) return { ok: false, message: "Masuk terlebih dahulu." };
      const name = input.name.trim();
      if (name.length < 2) return { ok: false, message: "Nama minimal 2 karakter." };
      if (input.interests.length === 0) {
        return { ok: false, message: "Pilih minimal satu minat." };
      }
      const nextUser: AuthUser = {
        ...user,
        name,
        interests: input.interests,
      };
      setUser(nextUser);
      saveSession(nextUser);
      updateAccount(user.id, { name, interests: input.interests });
      showToast("Profil dan minatmu tersimpan.");
      return { ok: true, message: "Profil dan minatmu tersimpan." };
    },
    [showToast, user],
  );

  const createSeatLock = useCallback(
    (eventId: string, quantity: number): SeatLockResult => {
      if (!user) return { ok: false, error: "Masuk terlebih dahulu." };
      const event = events.find((item) => item.id === eventId);
      if (!event) return { ok: false, error: "Event tidak ditemukan." };
      if (event.status !== "live") {
        return { ok: false, error: "Event tidak sedang live." };
      }
      const now = Date.now();
      lockRef.current = lockRef.current.filter(
        (lock) => lock.status === "active" && lock.expiresAt > now,
      );
      const activeQty = lockRef.current
        .filter((lock) => lock.eventId === eventId)
        .reduce((sum, lock) => sum + lock.quantity, 0);
      const remaining = Math.max(event.capacity - event.sold - activeQty, 0);
      if (remaining < quantity) {
        return {
          ok: false,
          error:
            remaining <= 0
              ? "Kursi sudah penuh."
              : `Kursi tidak cukup. Tersisa ${remaining}.`,
        };
      }
      const lock: SeatLock = {
        id: makeId("lock"),
        eventId,
        userId: user.id,
        quantity,
        status: "active",
        expiresAt: now + 5 * 60 * 1000,
      };
      lockRef.current.push(lock);
      const remainingAfter = remaining - quantity;
      return {
        ok: true,
        id: lock.id,
        expiresAt: new Date(lock.expiresAt).toISOString(),
        remaining: remainingAfter,
      };
    },
    [events, user],
  );

  const releaseSeatLock = useCallback((lockId: string) => {
    lockRef.current = lockRef.current.map((lock) =>
      lock.id === lockId ? { ...lock, status: "released" as const } : lock,
    );
  }, []);

  const confirmSeatLock = useCallback(
    (
      lockId: string,
      attendee: { attendeeName: string; attendeeEmail: string; attendeePhone: string },
    ): ConfirmSeatResult => {
      const lock = lockRef.current.find((item) => item.id === lockId);
      if (!lock) {
        return { ok: false, error: "Lock kursi tidak ditemukan.", status: 404 };
      }
      if (lock.status === "confirmed") {
        return { ok: false, error: "Lock kursi sudah dikonfirmasi.", status: 409 };
      }
      if (lock.status !== "active" || lock.expiresAt <= Date.now()) {
        return { ok: false, error: "Lock kursi sudah kedaluwarsa.", status: 409 };
      }
      const event = events.find((item) => item.id === lock.eventId);
      if (!event) {
        return { ok: false, error: "Event tiket tidak ditemukan.", status: 404 };
      }
      if (event.status !== "live") {
        return { ok: false, error: "Event tidak sedang live.", status: 409 };
      }

      const createdAt = new Date().toISOString();
      const newTickets: TicketRecord[] = [];
      for (let i = 0; i < lock.quantity; i += 1) {
        newTickets.push({
          id: makeId("tkt"),
          userId: lock.userId,
          eventId: lock.eventId,
          orderId: lock.id,
          ticketCode: makeTicketCode(),
          attendeeName: attendee.attendeeName || user?.name || "Peserta",
          attendeeEmail:
            attendee.attendeeEmail || user?.email || "peserta@lockitin.id",
          attendeePhone: attendee.attendeePhone || "",
          checkedInAt: null,
          createdAt,
        });
      }

      lock.status = "confirmed";
      setTickets((current) => [...newTickets, ...current]);
      setEvents((current) =>
        current.map((item) =>
          item.id === lock.eventId
            ? { ...item, sold: Math.min(item.capacity, item.sold + lock.quantity) }
            : item,
        ),
      );

      return {
        ok: true,
        orderId: lock.id,
        tickets: newTickets.map((ticket) => ({
          id: ticket.id,
          ticketCode: ticket.ticketCode,
        })),
      };
    },
    [events, user],
  );

  const checkInTicket = useCallback(
    (code: string): CheckInResult => {
      const normalized = code.trim().toUpperCase();
      const ticket = tickets.find(
        (item) => item.ticketCode.toUpperCase() === normalized,
      );
      if (!ticket) return { ok: false, error: "Kode tiket tidak ditemukan." };
      const event = events.find((item) => item.id === ticket.eventId);
      if (!event) return { ok: false, error: "Event tiket tidak ditemukan." };
      if (event.organizerId !== activeOrganizerId) {
        return { ok: false, error: "Kamu tidak punya akses ke tiket event ini." };
      }
      if (ticket.checkedInAt) {
        return { ok: false, error: "Tiket sudah check-in." };
      }
      const now = new Date().toISOString();
      const updatedTicket: TicketRecord = { ...ticket, checkedInAt: now };
      const nextTickets = tickets.map((item) =>
        item.id === ticket.id ? updatedTicket : item,
      );
      setTickets(nextTickets);

      const sold = nextTickets.filter((item) => item.eventId === event.id).length;
      const checked = nextTickets.filter(
        (item) => item.eventId === event.id && item.checkedInAt,
      ).length;
      const rate = sold > 0 ? Math.round((checked / sold) * 100) : event.checkInRate;
      const updatedEvent = { ...event, checkInRate: rate };
      setEvents((current) =>
        current.map((item) => (item.id === event.id ? updatedEvent : item)),
      );

      return { ok: true, ticket: updatedTicket, event: updatedEvent };
    },
    [activeOrganizerId, events, tickets],
  );

  const submitReview = useCallback(
    (eventSlug: string, rating: number, comment: string): ActionResult => {
      if (!user) return { ok: false, message: "Masuk terlebih dahulu." };
      if (rating < 1 || rating > 5) {
        return { ok: false, message: "Rating harus 1 sampai 5." };
      }
      const event = events.find((item) => item.slug === eventSlug);
      if (!event) return { ok: false, message: "Event tidak ditemukan." };

      const now = new Date().toISOString();
      const existing = reviews.find(
        (item) => item.eventId === event.id && item.isMine,
      );
      const nextReview: EventReview = existing
        ? {
            ...existing,
            rating,
            comment: comment.trim(),
            updatedAt: now,
          }
        : {
            id: makeId("rev"),
            eventId: event.id,
            rating,
            comment: comment.trim(),
            authorName: user.name,
            isMine: true,
            createdAt: now,
            updatedAt: now,
          };
      const nextReviews = existing
        ? reviews.map((item) => (item.id === existing.id ? nextReview : item))
        : [nextReview, ...reviews];
      setReviews(nextReviews);

      const eventReviews = nextReviews.filter((item) => item.eventId === event.id);
      const average =
        eventReviews.reduce((sum, item) => sum + item.rating, 0) /
        Math.max(eventReviews.length, 1);
      const updatedEvent = {
        ...event,
        rating: Number(average.toFixed(1)),
        reviewCount: eventReviews.length,
      };
      setEvents((current) =>
        current.map((item) => (item.id === event.id ? updatedEvent : item)),
      );
      const message = existing ? "Ulasan diperbarui." : "Ulasan terkirim.";
      showToast(message);
      return { ok: true, message };
    },
    [events, reviews, showToast, user],
  );

  const value = useMemo<DemoContextValue>(
    () => ({
      hydrated,
      user,
      events,
      organizers,
      applications,
      tickets,
      reviews,
      plan,
      activeOrganizer,
      activeOrganizerId,
      highlightCredits,
      bannerCredits,
      forYouRequest,
      openAuth,
      login,
      register,
      loginAs,
      isDemoMode: DEMO_MODE,
      logout,
      resetDemo,
      changePlan,
      activateBooster,
      submitEvent,
      updateEvent,
      deleteEvent,
      approveEvent,
      rejectEvent,
      bulkApprove,
      applyOrganizer,
      decideApplication,
      verifyOrganizer,
      setTrustLevel,
      saveProfile,
      createSeatLock,
      releaseSeatLock,
      confirmSeatLock,
      checkInTicket,
      submitReview,
      showToast,
    }),
    [
      hydrated,
      user,
      events,
      organizers,
      applications,
      tickets,
      reviews,
      plan,
      activeOrganizer,
      activeOrganizerId,
      highlightCredits,
      bannerCredits,
      forYouRequest,
      openAuth,
      login,
      register,
      loginAs,
      logout,
      resetDemo,
      changePlan,
      activateBooster,
      submitEvent,
      updateEvent,
      deleteEvent,
      approveEvent,
      rejectEvent,
      bulkApprove,
      applyOrganizer,
      decideApplication,
      verifyOrganizer,
      setTrustLevel,
      saveProfile,
      createSeatLock,
      releaseSeatLock,
      confirmSeatLock,
      checkInTicket,
      submitReview,
      showToast,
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
