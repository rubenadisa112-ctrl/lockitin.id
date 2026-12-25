import type { TrustLevel } from "@/lib/types";
import { TRUST_LEVEL_RULES, getPayoutBreakdown as configGetPayoutBreakdown } from "@/lib/business-config";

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
    label: TRUST_LEVEL_RULES[0].label,
    requirement: TRUST_LEVEL_RULES[0].requirement,
    stage1Percent: TRUST_LEVEL_RULES[0].stage1Percent,
    stage1Cap: TRUST_LEVEL_RULES[0].stage1Cap,
    stage1CapLabel: TRUST_LEVEL_RULES[0].stage1Cap ? `Maks. ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(TRUST_LEVEL_RULES[0].stage1Cap)}` : "Tanpa batas",
  },
  1: {
    level: 1,
    label: TRUST_LEVEL_RULES[1].label,
    requirement: TRUST_LEVEL_RULES[1].requirement,
    stage1Percent: TRUST_LEVEL_RULES[1].stage1Percent,
    stage1Cap: TRUST_LEVEL_RULES[1].stage1Cap,
    stage1CapLabel: TRUST_LEVEL_RULES[1].stage1Cap ? `Maks. ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(TRUST_LEVEL_RULES[1].stage1Cap)}` : "Tanpa batas",
  },
  2: {
    level: 2,
    label: TRUST_LEVEL_RULES[2].label,
    requirement: TRUST_LEVEL_RULES[2].requirement,
    stage1Percent: TRUST_LEVEL_RULES[2].stage1Percent,
    stage1Cap: TRUST_LEVEL_RULES[2].stage1Cap,
    stage1CapLabel: TRUST_LEVEL_RULES[2].stage1Cap ? `Maks. ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(TRUST_LEVEL_RULES[2].stage1Cap)}` : "Tanpa batas",
  },
  3: {
    level: 3,
    label: TRUST_LEVEL_RULES[3].label,
    requirement: TRUST_LEVEL_RULES[3].requirement,
    stage1Percent: TRUST_LEVEL_RULES[3].stage1Percent,
    stage1Cap: TRUST_LEVEL_RULES[3].stage1Cap,
    stage1CapLabel: TRUST_LEVEL_RULES[3].stage1Cap ? `Maks. ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(TRUST_LEVEL_RULES[3].stage1Cap)}` : "Tanpa batas",
  },
};

export const PAYOUT_RULES = [
  "Dana bersih = penjualan harga tiket - komisi - refund.",
  "Tahap 1 (H-2): persentase sesuai level kepercayaan (Level 0 20%, Level 1 40%, Level 2 50%, Level 3 60%) dari dana bersih yang sudah terkumpul, untuk organizer yang lolos KYC dan eventnya disetujui admin.",
  "Khusus setiap level, Tahap 1 dibatasi maksimal per level (Level 0 Rp2.000.000, Level 1 Rp3.000.000, Level 2 Rp5.000.000, Level 3 Rp7.500.000).",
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
  return configGetPayoutBreakdown(net, level);
}

export function getMaxEarlyPayout(level: TrustLevel) {
  return TRUST_LEVELS[level].stage1Cap;
}
