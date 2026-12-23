"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDemo } from "@/components/demo-provider";
import { TRUST_LEVELS } from "@/lib/payouts";
import type { TrustLevel } from "@/lib/types";

const LEVELS: TrustLevel[] = [0, 1, 2, 3];

export function AdminTrustLevel({
  organizerId,
  trustLevel,
}: {
  organizerId: string;
  trustLevel: TrustLevel;
}) {
  const router = useRouter();
  const { showToast } = useDemo();
  const [value, setValue] = useState<TrustLevel>(trustLevel);
  const [busy, setBusy] = useState(false);

  async function update(next: TrustLevel) {
    const previous = value;
    setValue(next);
    setBusy(true);
    try {
      const response = await fetch("/api/admin/organizers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizerId, trustLevel: next }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string; message?: string }
        | null;
      if (!response.ok) {
        setValue(previous);
        showToast(data?.error ?? "Level kepercayaan gagal diperbarui.");
        return;
      }
      showToast(data?.message ?? "Level kepercayaan diperbarui.");
      router.refresh();
    } catch {
      setValue(previous);
      showToast("Level kepercayaan gagal diperbarui.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <select
      value={value}
      disabled={busy}
      onChange={(event) => update(Number(event.target.value) as TrustLevel)}
      aria-label={`Level kepercayaan untuk ${organizerId}`}
      className="h-10 rounded-full border border-line bg-subtle px-3 text-base font-medium text-ink outline-none focus:border-primary disabled:opacity-50"
    >
      {LEVELS.map((level) => (
        <option key={level} value={level}>
          {TRUST_LEVELS[level].label}
        </option>
      ))}
    </select>
  );
}
