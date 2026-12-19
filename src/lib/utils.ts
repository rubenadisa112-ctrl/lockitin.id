import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { EventItem, Interest } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatIDR(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCompactIDR(value: number) {
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toLocaleString("id-ID", {
      maximumFractionDigits: 1,
    })} jt`;
  }
  if (value >= 1_000) {
    return `Rp ${(value / 1_000).toLocaleString("id-ID", {
      maximumFractionDigits: 0,
    })} rb`;
  }
  return formatIDR(value);
}

export function getRemaining(event: EventItem) {
  return Math.max(event.capacity - event.sold, 0);
}

export function eventMatchesInterests(event: EventItem, interests: Interest[]) {
  if (interests.length === 0) return false;
  return (
    interests.includes(event.category) ||
    event.targetInterests.some((interest) => interests.includes(interest))
  );
}

export function getDayParts(date: string) {
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    day: "2-digit",
    month: "short",
    weekday: "short",
  }).formatToParts(new Date(date));

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    day: get("day"),
    month: get("month").replace(".", ""),
    weekday: get("weekday"),
  };
}

export function formatEventDate(date: string) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function formatEventDateShort(date: string) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function formatEventTime(date: string, endTime?: string) {
  const start = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date(date))
    .replace(".", ":");

  return endTime ? `${start}–${endTime} WITA` : `${start} WITA`;
}

export function formatCountdown(totalSeconds: number) {
  const safe = Math.max(totalSeconds, 0);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
