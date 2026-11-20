import { DashboardNav } from "@/components/dashboard-nav";
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
      >
        Skip to content
      </a>
      <DashboardNav />
      <main id="main" className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-9 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-400/20 bg-violet-500/5 px-4 py-3 text-xs leading-relaxed text-violet-200">
          <p>
            Read-only sample. Figures are illustrative, with no live visitors or
            account data.
          </p>
          <span className="text-muted-fg">Changes are disabled</span>
        </div>
        {children}
      </main>
    </>
  );
}
