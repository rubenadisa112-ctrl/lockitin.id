export type Interest =
  | "Olahraga"
  | "Live cooking"
  | "Networking"
  | "Musik"
  | "Kuliner"
  | "Seni & Budaya"
  | "Teknologi"
  | "Wellness"
  | "Sosial";

export type EventCategory = Interest;

export type Area = "Denpasar" | "Renon" | "Sanur" | "Canggu" | "Ubud";

export type PlanName = "Gratis" | "Pro" | "Business";

export type TrustLevel = 0 | 1 | 2 | 3;

export type EventStatus = "live" | "review" | "rejected";

export type KycStatus = "verified" | "pending" | "unverified";

export type Host = {
  name: string;
  handle: string;
  bio: string;
  initials: string;
  color: string;
  verified: boolean;
  eventsHosted: number;
  instagram: string;
};

export type Role = "user" | "organizer" | "admin";

export type Organizer = {
  id: string;
  name: string;
  handle: string;
  plan: PlanName;
  kycStatus: KycStatus;
  trustLevel: TrustLevel;
  highlightCredits?: number;
  bannerCredits?: number;
  ownerUserId?: string | null;
};

export type OrganizerApplication = {
  id: string;
  userId: string;
  communityName: string;
  handle: string;
  instagram: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

export type EventItem = {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: EventCategory;
  area: Area;
  venue: string;
  address: string;
  date: string;
  endTime: string;
  schedule: string;
  price: number;
  capacity: number;
  sold: number;
  checkInRate: number;
  image: string;
  imageAlt: string;
  host: Host;
  organizerId: string;
  status: EventStatus;
  highlight: boolean;
  banner: boolean;
  targetInterests: Interest[];
  highlights: string[];
  includes: string[];
  goodToKnow: string[];
  featured?: boolean;
  badge?: string;
  rating?: number;
  reviewCount?: number;
};

export type EventReview = {
  id: string;
  eventId: string;
  rating: number;
  comment: string;
  authorName: string;
  isMine: boolean;
  createdAt: string;
  updatedAt: string;
};

export type EventReviewSummary = {
  average: number;
  count: number;
};

export type Plan = {
  name: PlanName;
  price: number;
  rate: number;
  feeMin: number;
  maxActive: number | null;
  highlightQuota: number;
  bannerQuota: number;
  extraInterest: boolean;
  queuePriority: number;
  tagline: string;
  features: string[];
  crm: string;
  membership: boolean;
  staffAccounts: number | null;
  autoReminders: boolean;
  reportExport: boolean;
  prioritySupport: boolean;
};

export type ValidationCheck = {
  key: string;
  name: string;
  required: boolean;
  passed: boolean;
  detail: string;
};

export type ReviewResult = "auto" | "manual" | "held" | "risky";

export type EventValidation = {
  checks: ValidationCheck[];
  result: ReviewResult;
  requiredPassed: boolean;
  failedRequired: ValidationCheck[];
};

export type DemoUser = {
  name: string;
  email: string;
  interests: Interest[];
};

export type AuthUser = DemoUser & {
  id: string;
  role: Role;
  organizerId: string | null;
};

export type TicketRecord = {
  id: string;
  userId: string;
  eventId: string;
  orderId: string;
  ticketCode: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  checkedInAt: string | null;
  createdAt: string;
};
