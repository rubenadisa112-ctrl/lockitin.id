import type { TrustLevel } from "@/lib/types";

export const STAGE_1_LEVEL0_CAP = 5_000_000;
export const STAGE_1_TIMING = "H-2";
export const STAGE_2_TIMING = "H+2";

export type PayoutRule = {
  level: TrustLevel;
  label: string;
  requirement: string;
  stage1Percent: number;
  stage1Cap: number | null;
  stage1CapLabel: string;
};

export const TRUST_LEVELS: Record<TrustLevel, PayoutRule> = {
  0: {
    level: 0,
    label: "Level 0 · Baru",
    requirement: "KYC lolos",
    stage1Percent: 30,
    stage1Cap: STAGE_1_LEVEL0_CAP,
    stage1CapLabel: "Maks. Rp5.000.000",
  },
  1: {
    level: 1,
    label: "Level 1 · Terbukti",
    requirement: "Minimal 1 event selesai tanpa sengketa",
    stage1Percent: 40,
    stage1Cap: null,
    stage1CapLabel: "Tanpa batas",
  },
  2: {
    level: 2,
    label: "Level 2 · Tepercaya",
    requirement: "Minimal 3 event, check-in minimal 70%, rating baik",
    stage1Percent: 50,
    stage1Cap: null,
    stage1CapLabel: "Tanpa batas",
  },
  3: {
    level: 3,
    label: "Level 3 · Mitra",
    requirement: "Minimal 10 event tanpa sengketa",
    stage1Percent: 60,
    stage1Cap: null,
    stage1CapLabel: "Tanpa batas",
  },
};

export const PAYOUT_RULES = [
  "Dana bersih = penjualan harga tiket - komisi - refund.",
  "Tahap 1 (H-2): persentase sesuai level kepercayaan (Level 0 30%, Level 1 40%, Level 2 50%, Level 3 60%) dari dana bersih yang sudah terkumpul, untuk organizer yang lolos KYC dan eventnya disetujui admin.",
  "Khusus Level 0, Tahap 1 dibatasi maksimal Rp5.000.000. Level 1–3 tanpa batas.",
  "Tahap 2 (H+2): seluruh sisa dana bersih setelah check-in QR tercatat dan tidak ada sengketa terbuka.",
  "Tiket yang terjual setelah H-2 masuk ke Tahap 2.",
  "Event yang disetujui kurang dari 2 hari sebelum acara: Tahap 1 diproses saat disetujui.",
  "Dana yang belum cair ditahan jika event batal, ada sengketa terbuka, atau check-in kosong.",
  "Jika dana bersih saat H+2 lebih kecil dari Tahap 1, selisihnya dicatat sebagai tagihan ke organizer.",
  "Langganan tidak mengubah jadwal pencairan, persentase pencairan, atau level kepercayaan.",
];

export const PAYOUT_DISPUTE_NOTE =
  "Dana yang belum cair ditahan jika event batal, ada sengketa terbuka, atau check-in kosong sampai ditinjau admin. Jika dana bersih saat H+2 lebih kecil dari Tahap 1, selisihnya dicatat sebagai tagihan ke organizer.";

export const PAYOUT_TIMING_NOTE =
  "Tiket yang terjual setelah H-2 masuk ke Tahap 2. Event yang disetujui kurang dari 2 hari sebelum acara: Tahap 1 diproses saat disetujui.";

export function normalizeTrustLevel(value: number | null | undefined): TrustLevel {
  if (value === 1 || value === 2 || value === 3) return value;
  return 0;
}

export function getPayoutSchedule(level: TrustLevel) {
  const rule = TRUST_LEVELS[level];
  return {
    ...rule,
    stage1Timing: STAGE_1_TIMING,
    stage2Timing: STAGE_2_TIMING,
    scheduleNote:
      "Jadwal pencairan sama untuk semua paket dan semua event berbayar; persentase Tahap 1 mengikuti level kepercayaan.",
    disputeNote: PAYOUT_DISPUTE_NOTE,
    timingNote: PAYOUT_TIMING_NOTE,
  };
}

export function getPayoutBreakdown(net: number, level: TrustLevel) {
  const safeNet = Math.max(Math.round(net), 0);
  const rule = TRUST_LEVELS[level];
  const stage1Raw = Math.round((safeNet * rule.stage1Percent) / 100);
  const stage1 = rule.stage1Cap === null ? stage1Raw : Math.min(stage1Raw, rule.stage1Cap);
  const stage2Raw = safeNet - stage1;
  return {
    net: safeNet,
    stage1Raw,
    stage1,
    stage2: Math.max(stage2Raw, 0),
    organizerInvoice: Math.max(-stage2Raw, 0),
    cap: rule.stage1Cap,
    capped: rule.stage1Cap !== null && stage1Raw > rule.stage1Cap,
  };
}

export function getMaxEarlyPayout(level: TrustLevel) {
  return TRUST_LEVELS[level].stage1Cap;
}
