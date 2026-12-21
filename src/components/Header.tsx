import Link from "next/link";
import { nav } from "@/lib/site";
import { HeaderLogo } from "./HeaderLogo";
import { headerCss } from "@/lib/mark";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";
import { NavLink } from "./NavLink";
import { container } from "./ui";

export function Header() {
  return (
    <>
    <style dangerouslySetInnerHTML={{ __html: headerCss() }} />
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/90 backdrop-blur supports-[backdrop-filter]:bg-bg/80">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className={`${container} flex h-[4.5rem] items-center justify-between gap-4 xl:gap-6`}>
        <Link href="/" aria-label="Rubiks, home" className="shrink-0">
          <HeaderLogo className="h-8 sm:h-9" />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center xl:gap-1">
            {nav.map((n) => (
              <li key={n.href}>
                <NavLink href={n.href}>{n.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          <Link href="/the-solve" className="whitespace-nowrap rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white lift lift-sm lift-blue hover:bg-deep">
            Get The Solve
          </Link>
        </div>
        <MobileMenu />
      </div>
    </header>
    </>
  );
}
