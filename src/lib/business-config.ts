/**
 * Konfigurasi bisnis terpusat untuk lockitin.id
 * Semua angka bisnis diubah dari sini, bukan hardcoded di file lain.
 * Versi: 25 Desember 2026 (sesuai spec Fase A).
 */

import type { PlanName } from "./types";

// ----------------------------------------------------------------------------
// FEE & KOMISI
// ----------------------------------------------------------------------------

/** Biaya layanan flat yang dibayar pembeli per tiket berbayar (Rupiah) */
export const SERVICE_FEE_PER_TICKET = 2000;

/** Komisi organizer per paket (persentase dari harga tiket) */
export const PLAN_COMMISSION_RATES: Record<PlanName, number> = {
  Gratis: 0.03,
  Pro: 0.02,
  Business: 0.015,
};

// ----------------------------------------------------------------------------
// LOCK KURSI
// ----------------------------------------------------------------------------

/** Durasi kunci kursi saat checkout (menit) */
export const SEAT_LOCK_DURATION_MINUTES = 5;

// ----------------------------------------------------------------------------
// PAKET & QUOTA
// ----------------------------------------------------------------------------

/** Biaya booster per jenis (Rupiah) */
export const BOOST_PRICES = {
  highlight: 49000,
  banner: 99000,
};

/** Kuota gratis highlight per paket (per bulan) */
export const PLAN_HIGHLIGHT_QUOTAS: Record<PlanName, number> = {
  Gratis: 0,
  Pro: 1,
  Business: 2,
};

/** Kuota gratis banner per paket (per bulan) */
export const PLAN_BANNER_QUOTAS: Record<PlanName, number> = {
  Gratis: 0,
  Pro: 0,
  Business: 1,
};

/** Maksimal acara aktif per paket (null = tanpa batas) */
export const PLAN_MAX_ACTIVE_EVENTS: Record<PlanName, number | null> = {
  Gratis: 3,
  Pro: null,
  Business: null,
};

/** Akun staf check-in per paket (null = tanpa batas) */
export const PLAN_STAFF_ACCOUNTS: Record<PlanName, number | null> = {
  Gratis: 1,
  Pro: 3,
  Business: null,
};

// ----------------------------------------------------------------------------
// LEVEL KEPERCAYAAN & PAYOUT
// ----------------------------------------------------------------------------

export type TrustLevel = 0 | 1 | 2 | 3;

export interface PayoutRule {
  level: TrustLevel;
  label: string;
  requirement: string;
  stage1Percent: number;
  stage1Cap: number | null; // dalam Rupiah
}

/** Aturan payout per level kepercayaan */
export const TRUST_LEVEL_RULES: Record<TrustLevel, PayoutRule> = {
  0: {
    level: 0,
    label: "Level 0 · Baru",
    requirement: "KYC lolos",
    stage1Percent: 20,
    stage1Cap: 2_000_000,
  },
  1: {
    level: 1,
    label: "Level 1 · Terbukti",
    requirement: "Minimal 1 event selesai tanpa sengketa",
    stage1Percent: 40,
    stage1Cap: 3_000_000,
  },
  2: {
    level: 2,
    label: "Level 2 · Tepercaya",
    requirement: "Minimal 3 event, check-in minimal 70%, rating baik",
    stage1Percent: 50,
    stage1Cap: 5_000_000,
  },
  3: {
    level: 3,
    label: "Level 3 · Mitra",
    requirement: "Minimal 10 event tanpa sengketa",
    stage1Percent: 60,
    stage1Cap: 7_500_000,
  },
};

// ----------------------------------------------------------------------------
// AGENT KONFIGURASI (Fase A: MOCK)
// ----------------------------------------------------------------------------

/** Kuota panggilan agent per acara per paket (untuk demo, nanti dihitung per token) */
export const AGENT_CALLS_PER_EVENT: Record<PlanName, number> = {
  Gratis: 60,
  Pro: 150,
  Business: 150,
};

/** Maksimal pesan promosi per peserta per minggu (di seluruh platform) */
export const MAX_PROMO_MESSAGES_PER_WEEK = 2;

/** Tenggat waktu respons admin untuk escalation (jam) */
export const ESCALATION_RESPONSE_DEADLINE_HOURS = 12;

// ----------------------------------------------------------------------------
// UTILITY FUNCTIONS
// ----------------------------------------------------------------------------

/** Format persentase dengan koma desimal Indonesia */
export function formatPercent(value: number): string {
  const percent = Number((value * 100).toFixed(2));
  return `${String(percent).replace(".", ",")}%`;
}

/** Format Rupiah tanpa simbol */
export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

/** Hitung biaya layanan untuk kuantitas tertentu */
export function calculateServiceFee(price: number, quantity = 1): number {
  if (price <= 0) return 0;
  return SERVICE_FEE_PER_TICKET * Math.max(Math.trunc(quantity), 0);
}

/** Hitung komisi organizer berdasarkan paket */
export function calculateOrganizerCommission(price: number, plan: PlanName): number {
  if (price <= 0) return 0;
  const rate = PLAN_COMMISSION_RATES[plan];
  return Math.round(price * rate);
}

/** Hitung net revenue untuk organizer */
export function calculateOrganizerNet(price: number, plan: PlanName): number {
  return Math.max(price - calculateOrganizerCommission(price, plan), 0);
}

/** Hitung total yang dibayar pembeli */
export function calculateBuyerTotal(price: number, quantity = 1): number {
  if (price <= 0) return 0;
  return price * Math.max(Math.trunc(quantity), 0) + calculateServiceFee(price, quantity);
}

/** Validasi apakah level kepercayaan valid */
export function isValidTrustLevel(value: number | null | undefined): value is TrustLevel {
  return value === 0 || value === 1 || value === 2 || value === 3;
}

/** Normalisasi ke level kepercayaan (default 0) */
export function normalizeTrustLevel(value: number | null | undefined): TrustLevel {
  return isValidTrustLevel(value) ? value : 0;
}

/** Hitung payout breakdown berdasarkan net revenue dan level */
export function getPayoutBreakdown(netRevenue: number, level: TrustLevel) {
  const safeNet = Math.max(Math.round(netRevenue), 0);
  const rule = TRUST_LEVEL_RULES[level];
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