"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MessageSquare, Send, Star } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import type { EventReview, EventReviewSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

type ReviewsPayload = {
  reviews: EventReview[];
  summary: EventReviewSummary;
  canReview: boolean;
  myReview: EventReview | null;
};

function formatReviewDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "P"
  );
}

function StarRow({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Rating ${value} dari 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            size === "md" ? "h-5 w-5" : "h-3.5 w-3.5",
            star <= Math.round(value) ? "fill-primary text-primary" : "text-line",
          )}
        />
      ))}
    </span>
  );
}

export function EventReviews({
  slug,
  initialSummary = { average: 0, count: 0 },
}: {
  slug: string;
  initialSummary?: EventReviewSummary;
}) {
  const { user, openAuth, showToast } = useDemo();
  const [reviews, setReviews] = useState<EventReview[]>([]);
  const [summary, setSummary] = useState<EventReviewSummary>(initialSummary);
  const [canReview, setCanReview] = useState(false);
  const [myReview, setMyReview] = useState<EventReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyPayload = useCallback((payload: ReviewsPayload) => {
    setReviews(payload.reviews ?? []);
    setSummary(payload.summary ?? { average: 0, count: 0 });
    setCanReview(Boolean(payload.canReview));
    setMyReview(payload.myReview ?? null);
    setRating(payload.myReview?.rating ?? 0);
    setComment(payload.myReview?.comment ?? "");
  }, []);

  const loadReviews = useCallback(async () => {
    try {
      const response = await fetch(`/api/events/${slug}/reviews`, { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as ReviewsPayload;
      applyPayload(data);
    } catch {
      // Keep the initial summary when the request fails.
    } finally {
      setLoading(false);
    }
  }, [slug, applyPayload]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/events/${slug}/reviews`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: ReviewsPayload | null) => {
        if (!cancelled && data) applyPayload(data);
      })
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, applyPayload]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rating < 1) {
      setError("Pilih rating 1 sampai 5 bintang dulu.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "Ulasan gagal dikirim.");
        return;
      }
      showToast(myReview ? "Ulasan diperbarui." : "Terima kasih atas ulasannya.");
      await loadReviews();
    } catch {
      setError("Ulasan gagal dikirim.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="ulasan" className="mt-9 rounded-[16px] border border-line bg-paper p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="type-h2 tracking-[-0.03em] text-ink">
            Ulasan peserta
          </h2>
          <p className="type-support mt-2 text-muted">
            Cerita jujur dari peserta yang sudah check-in.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-[10px] border border-line bg-subtle px-4 py-3">
          <span className="font-body text-[1.75rem] font-bold leading-[1.2] tracking-[-0.03em] tabular-nums text-ink">
            {summary.count > 0 ? summary.average.toFixed(1) : "–"}
          </span>
          <div>
            <StarRow value={summary.average} />
            <p className="type-label mt-1 uppercase tabular-nums tracking-[0.1em] text-muted">
              {summary.count} ulasan
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="type-support mt-5 flex items-center gap-2 text-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Memuat ulasan…
        </div>
      ) : reviews.length === 0 ? (
        <div className="type-support mt-5 flex items-start gap-3 rounded-[10px] border border-dashed border-line bg-subtle p-4 text-muted">
          <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
          Belum ada ulasan untuk event ini. Ulasan pertama datang dari peserta yang sudah check-in.
        </div>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-[10px] border border-line bg-cream p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="type-label flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-ink">
                    {getInitials(review.authorName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {review.authorName}
                      {review.isMine ? (
                        <span className="type-label ml-2 rounded-full bg-[#c1fbd4] px-2 py-0.5 uppercase tracking-[0.08em] text-[#0a5c2b]">
                          Kamu
                        </span>
                      ) : null}
                    </p>
                    <p className="type-label text-muted">
                      {formatReviewDate(review.updatedAt || review.createdAt)}
                    </p>
                  </div>
                </div>
                <StarRow value={review.rating} />
              </div>
              {review.comment ? (
                <p className="type-support mt-3 whitespace-pre-line text-ink/85">
                  {review.comment}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 border-t border-line pt-5">
        {user ? (
          canReview ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {myReview ? "Ubah ulasanmu" : "Bagikan pengalamanmu"}
                  </p>
                  <p className="type-label mt-0.5 text-muted">
                    Rating dan ulasan bisa diperbarui kapan saja.
                  </p>
                </div>
                <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHovered(star)}
                      aria-label={`Beri rating ${star} bintang`}
                      aria-pressed={rating >= star}
                      className="rounded-md p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <Star
                        className={cn(
                          "h-6 w-6 transition-colors",
                          star <= (hovered || rating)
                            ? "fill-primary text-primary"
                            : "text-line",
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="Apa yang paling berkesan? Ceritakan singkat untuk calon peserta lain."
                className="lx-input min-h-[104px] resize-y px-4 py-3"
              />
              {error ? (
                <p className="type-label text-danger-text">{error}</p>
              ) : null}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="type-label tabular-nums text-muted">
                  {comment.length}/1000
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="lx-btn lx-btn-primary h-11 px-5"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : myReview ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {myReview ? "Simpan perubahan" : "Kirim ulasan"}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-start gap-3 rounded-[10px] bg-subtle p-4">
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
              <div className="type-support text-muted">
                <p className="font-semibold text-ink">Kamu belum bisa memberi ulasan.</p>
                <p>
                  Ulasan hanya terbuka untuk peserta yang sudah check-in di event ini.{" "}
                  <Link
                    href="/tiket"
                    className="font-bold text-accent underline underline-offset-4"
                  >
                    Lihat tiket saya
                  </Link>
                </p>
              </div>
            </div>
          )
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-subtle p-4">
            <div className="flex items-start gap-3">
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
              <p className="type-support text-muted">
                Sudah ikut event ini? Masuk untuk memberi rating dan ulasan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="lx-btn lx-btn-primary h-10 shrink-0 px-4"
            >
              Masuk
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
