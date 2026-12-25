"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useDemo } from "@/components/demo-provider";
import type { Role } from "@/lib/types";

export function DemoRoleGuard({
  allowed,
  children,
}: {
  allowed?: Role[];
  children: ReactNode;
}) {
  const { hydrated, user } = useDemo();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace(`/masuk?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (allowed && !allowed.includes(user.role)) {
      router.replace("/forbidden");
    }
  }, [allowed, hydrated, pathname, router, user]);

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm font-bold text-muted">
        Memuat sesi demo...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm font-bold text-muted">
        Mengarahkan ke halaman masuk...
      </div>
    );
  }

  if (allowed && !allowed.includes(user.role)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm font-bold text-muted">
        Mengarahkan ke halaman yang sesuai...
      </div>
    );
  }

  return <>{children}</>;
}
