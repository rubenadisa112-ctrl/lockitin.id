import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-cream",
        className,
      )}
      aria-label="lockitin, ke beranda"
    >
      <Image
        src="/lockitin-logo-light.png"
        alt=""
        width={1200}
        height={265}
        className="logo-for-light-track h-8 w-auto sm:h-9"
        sizes="(max-width: 640px) 148px, 166px"
      />
      <Image
        src="/lockitin-logo-dark.png"
        alt=""
        width={1200}
        height={265}
        className="logo-for-night-track h-8 w-auto sm:h-9"
        sizes="(max-width: 640px) 148px, 166px"
        priority
      />
    </Link>
  );
}
