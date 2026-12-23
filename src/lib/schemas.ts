import { z } from "zod";

const interestValues = [
  "Olahraga",
  "Live cooking",
  "Networking",
  "Musik",
  "Kuliner",
  "Seni & Budaya",
  "Teknologi",
  "Wellness",
  "Sosial",
] as const;

const areaValues = ["Denpasar", "Renon", "Sanur", "Canggu", "Ubud"] as const;
const planValues = ["Gratis", "Pro", "Business"] as const;

export const interestSchema = z.enum(interestValues);

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(200),
    password: z.string().min(8).max(200),
    interests: z.array(interestSchema).min(1).max(interestValues.length),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().email().max(200),
    password: z.string().min(1).max(200),
  })
  .strict();

export const profileSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    interests: z.array(interestSchema).min(1).max(interestValues.length),
  })
  .strict();

export const eventCreateSchema = z
  .object({
    title: z.string().trim().min(3).max(140),
    tagline: z.string().trim().min(3).max(180),
    description: z.string().trim().max(3000).optional().default(""),
    category: z.enum(interestValues),
    area: z.enum(areaValues),
    venue: z.string().trim().min(2).max(160),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    time: z.string().regex(/^\d{2}:\d{2}$/),
    endTime: z.string().regex(/^\d{2}:\d{2}$/),
    capacity: z.coerce.number().int().min(1).max(100),
    price: z.coerce.number().int().min(0).max(10000000),
    schedule: z.string().trim().min(3).max(200),
  })
  .strict()
  .refine((data) => data.price === 0 || data.price >= 10000, {
    message: "Harga tiket berbayar minimal Rp10.000.",
    path: ["price"],
  })
  .refine((data) => !/menyusul/i.test(data.schedule), {
    message: "Jadwal lengkap wajib diisi.",
    path: ["schedule"],
  });

export const eventUpdateSchema = z
  .object({
    title: z.string().trim().min(3).max(140).optional(),
    tagline: z.string().trim().min(3).max(180).optional(),
    description: z.string().trim().max(3000).optional(),
    category: z.enum(interestValues).optional(),
    area: z.enum(areaValues).optional(),
    venue: z.string().trim().min(2).max(160).optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
    endTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
    capacity: z.coerce.number().int().min(1).max(100).optional(),
    price: z.coerce.number().int().min(0).max(10000000).optional(),
    schedule: z.string().trim().min(3).max(200).optional(),
  })
  .strict()
  .refine((data) => data.price === undefined || data.price === 0 || data.price >= 10000, {
    message: "Harga tiket berbayar minimal Rp10.000.",
    path: ["price"],
  })
  .refine((data) => data.schedule === undefined || !/menyusul/i.test(data.schedule), {
    message: "Jadwal lengkap wajib diisi.",
    path: ["schedule"],
  });

export const planChangeSchema = z
  .object({ plan: z.enum(planValues) })
  .strict();

export const boosterSchema = z
  .object({
    eventId: z.string().min(1).max(120),
    type: z.enum(["highlight", "banner"]),
    extraInterest: interestSchema.optional().or(z.literal("")),
  })
  .strict();

export const organizerApplicationSchema = z
  .object({
    communityName: z.string().trim().min(2).max(120),
    handle: z.string().trim().min(2).max(80),
    instagram: z.string().trim().max(200).optional().default(""),
  })
  .strict();

export const checkInSchema = z
  .object({ code: z.string().trim().min(5).max(80) })
  .strict();

export const seatLockCreateSchema = z
  .object({
    eventId: z.string().min(1).max(120),
    quantity: z.coerce.number().int().min(1).max(4),
  })
  .strict();

export const seatLockConfirmSchema = z
  .object({
    lockId: z.string().uuid(),
    attendeeName: z.string().trim().min(2).max(80),
    attendeeEmail: z.string().trim().email().max(200),
    attendeePhone: z.string().trim().min(7).max(30),
  })
  .strict();

export const adminEventDecisionSchema = z
  .object({
    eventId: z.string().min(1).max(120),
    action: z.enum(["approve", "reject"]),
  })
  .strict();

export const adminBulkApproveSchema = z
  .object({ eventIds: z.array(z.string().min(1).max(120)).min(1).max(100) })
  .strict();

export const applicationDecisionSchema = z
  .object({ applicationId: z.string().uuid(), approve: z.boolean() })
  .strict();

export const verifyOrganizerSchema = z
  .object({
    organizerId: z.string().min(1).max(120),
    status: z.enum(["verified", "pending", "unverified"]).optional(),
    trustLevel: z.coerce.number().int().min(0).max(3).optional(),
  })
  .strict()
  .refine((data) => data.status !== undefined || data.trustLevel !== undefined, {
    message: "Status KYC atau level kepercayaan wajib diisi.",
  });

export const eventReviewSchema = z
  .object({
    rating: z.coerce.number().int().min(1).max(5),
    comment: z
      .string()
      .trim()
      .max(1000)
      .refine((value) => value.length === 0 || value.length >= 3, {
        message: "Ulasan minimal 3 karakter.",
      })
      .optional()
      .default(""),
  })
  .strict();
