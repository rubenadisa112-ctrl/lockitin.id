import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  tone = "light",
}: {
  className?: string;
  /** "light" = logo putih untuk latar gelap, "dark" = logo gelap untuk latar terang */
  tone?: "light" | "dark";
}) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-cream",
        className,
      )}
      aria-label="lockitin, ke beranda"
    >
      <Image
        src="/logo-white.png"
        alt="Lockitin"
        width={120}
        height={26}
        className={cn(
          "h-7 w-auto object-contain transition-[filter] duration-300",
          tone === "dark" && "brightness-0",
        )}
        priority
      />
    </Link>
  );
}
