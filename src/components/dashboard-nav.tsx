"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flag, FlaskConical, Settings, LayoutDashboard } from "lucide-react";
const items = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/experiments", label: "Experiments", icon: FlaskConical },
  { href: "/dashboard/flags", label: "Flags", icon: Flag },
  { href: "/dashboard/settings", label: "Integration", icon: Settings },
];
export function DashboardNav() {
  const pathname = usePathname();
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8">
        <Link href="/dashboard" className="flex min-h-11 items-center gap-3">
          <span className="text-3xl font-semibold tracking-tight">
            flip<span className="text-accent">.</span>
          </span>
          <span className="rounded-full border border-border px-2 py-1 text-[10px] font-medium uppercase tracking-widest text-muted-fg">
            Sample workspace
          </span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex max-w-full flex-wrap gap-1"
        >
          {items.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm transition-colors ${active ? "bg-accent/15 text-accent-text" : "text-muted-fg hover:bg-muted hover:text-foreground"}`}
              >
                <item.icon size={16} aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
