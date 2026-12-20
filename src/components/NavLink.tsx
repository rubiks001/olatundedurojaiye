"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const active = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="nav-cube rounded-lg px-3 py-2 text-[0.95rem] font-medium text-muted transition-colors hover:text-heading aria-[current=page]:text-accent-text"
    >
      {children}
    </Link>
  );
}
