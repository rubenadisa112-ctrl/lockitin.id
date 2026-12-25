import type { Interest, Plan, PlanName } from "@/lib/types";
import {
  SERVICE_FEE_PER_TICKET,
  PLAN_COMMISSION_RATES,
  PLAN_MAX_ACTIVE_EVENTS,
  PLAN_HIGHLIGHT_QUOTAS,
  PLAN_BANNER_QUOTAS,
  PLAN_STAFF_ACCOUNTS,
} from "@/lib/business-config";

export const planOrder: PlanName[] = ["Gratis", "Pro", "Business"];

export { SERVICE_FEE_PER_TICKET };

export const PLANS: Record<PlanName, Plan> = {
  Gratis: {
    name: "Gratis",
    price: 0,
    rate: PLAN_COMMISSION_RATES.Gratis,
    feeMin: 0,
    maxActive: PLAN_MAX_ACTIVE_EVENTS.Gratis,
    highlightQuota: PLAN_HIGHLIGHT_QUOTAS.Gratis,
    bannerQuota: PLAN_BANNER_QUOTAS.Gratis,
    extraInterest: false,
    queuePriority: 3,
    tagline: "Mulai gratis, bayar saat transaksi berjalan.",
    features: [
      "Maksimal 3 acara aktif",
      "Komisi 3% per tiket berbayar",
      "CRM dasar dan 1 akun staf check-in",
      "Tanpa pengingat otomatis, ekspor laporan, atau bantuan prioritas",
      "Tanpa highlight atau banner gratis",
      "Tanpa biaya bulanan",
    ],
    crm: "Dasar",
    membership: false,
    staffAccounts: PLAN_STAFF_ACCOUNTS.Gratis,
    autoReminders: false,
    reportExport: false,
    prioritySupport: false,
  },
  Pro: {
    name: "Pro",
    price: 149000,
    rate: PLAN_COMMISSION_RATES.Pro,
    feeMin: 0,
    maxActive: PLAN_MAX_ACTIVE_EVENTS.Pro,
    highlightQuota: PLAN_HIGHLIGHT_QUOTAS.Pro,
    bannerQuota: PLAN_BANNER_QUOTAS.Pro,
    extraInterest: false,
    queuePriority: 2,
    tagline: "Untuk organizer yang rutin bikin acara.",
    features: [
      "Acara aktif tanpa batas",
      "Komisi 2% per tiket berbayar",
      "Pengingat otomatis ke peserta",
      "1 highlight gratis per bulan",
      "CRM penuh dan membership komunitas",
      "3 akun staf check-in",
      "Tanpa ekspor laporan dan bantuan prioritas",
      "Tanpa biaya minimum",
    ],
    crm: "Penuh",
    membership: true,
    staffAccounts: PLAN_STAFF_ACCOUNTS.Pro,
    autoReminders: true,
    reportExport: false,
    prioritySupport: false,
  },
  Business: {
    name: "Business",
    price: 349000,
    rate: PLAN_COMMISSION_RATES.Business,
    feeMin: 0,
    maxActive: PLAN_MAX_ACTIVE_EVENTS.Business,
    highlightQuota: PLAN_HIGHLIGHT_QUOTAS.Business,
    bannerQuota: PLAN_BANNER_QUOTAS.Business,
    extraInterest: true,
    queuePriority: 1,
    tagline: "Komisi 1,5% dan jangkauan audiens maksimal.",
    features: [
      "Acara aktif tanpa batas",
      "Komisi 1,5% per tiket berbayar",
      "Ekspor laporan dan bantuan prioritas",
      "2 highlight + 1 banner gratis per bulan",
      "Target minat tambahan untuk iklan",
      "CRM penuh + analitik repeat dan membership komunitas",
      "Pengingat otomatis ke peserta",
      "Akun staf check-in tanpa batas",
    ],
    crm: "Penuh + analitik repeat",
    membership: true,
    staffAccounts: PLAN_STAFF_ACCOUNTS.Business,
    autoReminders: true,
    reportExport: true,
    prioritySupport: true,
  },
};

export const PLAN_BENEFITS: Array<{
  label: string;
  values: Record<PlanName, string>;
}> = [
  {
    label: "Biaya bulanan",
    values: { Gratis: "Rp0", Pro: "Rp149.000", Business: "Rp349.000" },
  },
  {
    label: "Komisi per tiket berbayar",
    values: { Gratis: "3%", Pro: "2%", Business: "1,5%" },
  },
  {
    label: "Acara aktif",
    values: { Gratis: "Maks. 3", Pro: "Tanpa batas", Business: "Tanpa batas" },
  },
  {
    label: "Highlight gratis/bulan",
    values: { Gratis: "0", Pro: "1", Business: "2" },
  },
  {
    label: "Banner gratis/bulan",
    values: { Gratis: "0", Pro: "0", Business: "1" },
  },
  {
    label: "Target minat tambahan untuk iklan",
    values: { Gratis: "Tidak", Pro: "Tidak", Business: "Ya" },
  },
  {
    label: "CRM",
    values: {
      Gratis: "Dasar",
      Pro: "Penuh",
      Business: "Penuh + analitik repeat",
    },
  },
  {
    label: "Membership komunitas",
    values: { Gratis: "Tidak", Pro: "Ya", Business: "Ya" },
  },
  {
    label: "Akun staf check-in",
    values: { Gratis: "1", Pro: "3", Business: "Tanpa batas" },
  },
  {
    label: "Pengingat otomatis ke peserta",
    values: { Gratis: "Tidak", Pro: "Ya", Business: "Ya" },
  },
  {
    label: "Ekspor laporan",
    values: { Gratis: "Tidak", Pro: "Tidak", Business: "Ya" },
  },
  {
    label: "Bantuan prioritas",
    values: { Gratis: "Tidak", Pro: "Tidak", Business: "Ya" },
  },
];

import { BOOST_PRICES } from "@/lib/business-config";

export const BOOST = BOOST_PRICES;

export const INTEREST_AUDIENCE: Record<Interest, number> = {
  Olahraga: 1840,
  "Live cooking": 1260,
  Networking: 1520,
  Musik: 2210,
  Kuliner: 1950,
  "Seni & Budaya": 980,
  Teknologi: 1370,
  Wellness: 1180,
  Sosial: 1640,
};

export function formatPlanRate(rate: number) {
  const percent = Number((rate * 100).toFixed(2));
  return `${String(percent).replace(".", ",")}%`;
}

import {
  calculateOrganizerCommission,
  calculateOrganizerNet,
  calculateServiceFee,
  calculateBuyerTotal,
} from "@/lib/business-config";

export function getPlanFee(price: number, plan: PlanName) {
  return calculateOrganizerCommission(price, plan);
}

export function getOrganizerNet(price: number, plan: PlanName) {
  return calculateOrganizerNet(price, plan);
}

export function getServiceFee(price: number, quantity = 1) {
  return calculateServiceFee(price, quantity);
}

export function getBuyerTotal(price: number, quantity = 1) {
  return calculateBuyerTotal(price, quantity);
}

export function getPlanQuota(plan: PlanName) {
  return {
    highlight: PLANS[plan].highlightQuota,
    banner: PLANS[plan].bannerQuota,
  };
}

export function getMrr(organizers: Array<{ plan: PlanName }>) {
  return organizers.reduce((total, organizer) => total + PLANS[organizer.plan].price, 0);
}

export function getReach(interests: Interest[]) {
  return interests.reduce((total, interest) => total + INTEREST_AUDIENCE[interest], 0);
}
