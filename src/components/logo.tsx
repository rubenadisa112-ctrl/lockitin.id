import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-4 focus-visible:ring-offset-cream",
        className,
      )}
      aria-label="lockitin.id, ke beranda"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-[14px] bg-forest text-paper shadow-[0_4px_0_#12382a] transition-transform group-hover:-translate-y-0.5">
        <span className="absolute h-2 w-2 -translate-x-1.5 -translate-y-1 rounded-full bg-sun" />
        <span className="absolute h-2 w-2 translate-x-1.5 -translate-y-1 rounded-full bg-coral" />
        <span className="absolute h-2 w-2 translate-y-1.5 rounded-full bg-paper" />
      </span>
      <span className="font-display text-[27px] leading-none tracking-[-0.02em] text-ink">
        lockitin<span className="text-coral">.id</span>
      </span>
    </Link>
  );
}
