import type { Interest, Plan, PlanName } from "@/lib/types";

export const planOrder: PlanName[] = ["Starter", "Pro", "Business"];

export const PLANS: Record<PlanName, Plan> = {
  Starter: {
    name: "Starter",
    price: 0,
    rate: 0.06,
    feeMin: 2000,
    maxActive: 3,
    highlightQuota: 0,
    bannerQuota: 0,
    extraInterest: false,
    queuePriority: 3,
    tagline: "Coba dulu, tanpa biaya bulanan.",
    features: [
      "Maksimal 3 acara aktif",
      "Fee tiket 6%, minimum Rp2.000",
      "Tanpa highlight atau banner gratis",
      "Iklan bertarget tidak tersedia",
      "Antrean verifikasi standar",
      "Tanpa kontrak, bisa turun paket kapan saja",
    ],
  },
  Pro: {
    name: "Pro",
    price: 79000,
    rate: 0.04,
    feeMin: 1500,
    maxActive: null,
    highlightQuota: 1,
    bannerQuota: 0,
    extraInterest: false,
    queuePriority: 2,
    tagline: "Untuk organizer yang rutin bikin acara.",
    features: [
      "Acara aktif tanpa batas",
      "Fee tiket 4%, minimum Rp1.500",
      "1 highlight gratis per bulan",
      "Tanpa banner gratis",
      "Iklan bertarget: minat yang sama dengan acara",
      "Antrean verifikasi prioritas",
      "Tanpa kontrak, bisa turun paket kapan saja",
    ],
  },
  Business: {
    name: "Business",
    price: 199000,
    rate: 0.025,
    feeMin: 1000,
    maxActive: null,
    highlightQuota: 2,
    bannerQuota: 1,
    extraInterest: true,
    queuePriority: 1,
    tagline: "Jangkau audiens baru dengan iklan bertarget.",
    features: [
      "Acara aktif tanpa batas",
      "Fee tiket 2,5%, minimum Rp1.000",
      "2 highlight + 1 banner gratis per bulan",
      "Iklan bertarget: minat acara + 1 minat tambahan",
      "Antrean verifikasi prioritas utama",
      "Tanpa kontrak, bisa turun paket kapan saja",
    ],
  },
};

export const BOOST = {
  highlight: 49000,
  banner: 99000,
};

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

export function getPlanFee(price: number, plan: PlanName) {
  if (price <= 0) return 0;
  const selected = PLANS[plan];
  return Math.max(Math.round(price * selected.rate), selected.feeMin);
}

export function getOrganizerNet(price: number, plan: PlanName) {
  return Math.max(price - getPlanFee(price, plan), 0);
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
