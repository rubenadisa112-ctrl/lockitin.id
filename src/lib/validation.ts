import type {
  EventItem,
  EventValidation,
  Organizer,
  ReviewResult,
  ValidationCheck,
} from "@/lib/types";

export const BANNED_WORDS = [
  "transfer dulu",
  "pasti cuan",
  "jaminan untung",
  "investasi",
  "mlm",
  "rekening pribadi",
  "dp dulu",
];

export const REVIEW_RESULT_META: Record<
  ReviewResult,
  { label: string; shortLabel: string; tone: string; dot: string }
> = {
  auto: {
    label: "Lolos otomatis",
    shortLabel: "Lolos otomatis",
    tone: "bg-success-soft text-success-text",
    dot: "bg-success",
  },
  manual: {
    label: "Perlu cek manual",
    shortLabel: "Perlu cek manual",
    tone: "bg-warning-soft text-warning-text",
    dot: "bg-warning",
  },
  held: {
    label: "Tertahan, syarat wajib belum terpenuhi",
    shortLabel: "Tertahan",
    tone: "bg-warning-soft text-warning-text",
    dot: "bg-warning",
  },
  risky: {
    label: "Berisiko",
    shortLabel: "Berisiko",
    tone: "bg-danger-soft text-danger-text",
    dot: "bg-danger",
  },
};

export const REVIEW_RESULT_ORDER: Record<ReviewResult, number> = {
  auto: 0,
  manual: 1,
  held: 2,
  risky: 3,
};

export function validateEvent(
  event: EventItem,
  allEvents: EventItem[],
  organizer: Organizer | undefined,
): EventValidation {
  const title = event.title.trim();
  const description = event.description.trim();
  const combined = `${title} ${description}`.toLowerCase();
  const bannedFound = BANNED_WORDS.filter((word) => combined.includes(word));
  const duplicate = allEvents.some(
    (other) =>
      other.id !== event.id &&
      other.organizerId === event.organizerId &&
      other.status !== "rejected" &&
      other.title.trim().toLowerCase() === title.toLowerCase(),
  );
  const schedule = event.schedule.trim();
  const scheduleFilled = schedule.length > 0 && !/menyusul/i.test(schedule);

  const checks: ValidationCheck[] = [
    {
      key: "kyc",
      name: "Penyelenggara terverifikasi (KYC)",
      required: true,
      passed: organizer?.kycStatus === "verified",
      detail:
        organizer?.kycStatus === "verified"
          ? "KYC organizer sudah terverifikasi."
          : "KYC organizer belum terverifikasi.",
    },
    {
      key: "capacity",
      name: "Kuota 20–35 kursi",
      required: true,
      passed: event.capacity >= 20 && event.capacity <= 35,
      detail:
        event.capacity >= 20 && event.capacity <= 35
          ? `${event.capacity} kursi sesuai batas micro-event.`
          : `${event.capacity} kursi di luar rentang 20–35.`,
    },
    {
      key: "fraud",
      name: "Tidak ada kata-kata penipuan umum",
      required: true,
      passed: bannedFound.length === 0,
      detail:
        bannedFound.length === 0
          ? "Tidak ada kata terlarang."
          : `Kata terlarang: ${bannedFound.join(", ")}.`,
    },
    {
      key: "title",
      name: "Judul jelas (min. 10 karakter)",
      required: false,
      passed: title.length >= 10,
      detail:
        title.length >= 10
          ? "Judul cukup jelas."
          : `Judul baru ${title.length} karakter.`,
    },
    {
      key: "description",
      name: "Deskripsi lengkap (min. 30 karakter)",
      required: false,
      passed: description.length >= 30,
      detail:
        description.length >= 30
          ? "Deskripsi cukup lengkap."
          : `Deskripsi baru ${description.length} karakter.`,
    },
    {
      key: "schedule",
      name: "Jadwal terisi (tidak “menyusul”)",
      required: false,
      passed: scheduleFilled,
      detail: scheduleFilled
        ? `Jadwal: ${schedule}.`
        : "Jadwal kosong atau masih “menyusul”.",
    },
    {
      key: "price",
      name: "Harga wajar (maks. Rp250.000)",
      required: false,
      passed: event.price <= 250000,
      detail:
        event.price <= 250000
          ? "Harga masih dalam batas wajar."
          : "Harga tiket melebihi Rp250.000.",
    },
    {
      key: "duplicate",
      name: "Bukan acara ganda",
      required: false,
      passed: !duplicate,
      detail: duplicate
        ? "Judul yang sama sudah pernah dikirim organizer ini."
        : "Tidak ada duplikat dari organizer yang sama.",
    },
  ];

  const requiredPassed = checks.filter((check) => check.required).every((check) => check.passed);
  const failedRequired = checks.filter((check) => check.required && !check.passed);
  let result: ReviewResult = "auto";

  if (!checks.find((check) => check.key === "fraud")?.passed) {
    result = "risky";
  } else if (
    !checks.find((check) => check.key === "kyc")?.passed ||
    !checks.find((check) => check.key === "capacity")?.passed
  ) {
    result = "held";
  } else if (checks.some((check) => !check.passed)) {
    result = "manual";
  }

  return { checks, result, requiredPassed, failedRequired };
}
