import { AppNav, type Section } from "@/components/AppNav";

// Shell for the simple dashboard pages.
export function Page({ active, title, lead, children }: { active: Section; title: string; lead: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#fdfdfc] text-[#17171a] lg:pl-60">
      <AppNav active={active} />
      <main className="mx-auto flex max-w-[1000px] flex-col gap-5 p-4 lg:px-8 lg:py-8">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">{title}</h1>
          <p className="text-sm text-[#55544f]">{lead}</p>
        </div>
        {children}
      </main>
    </div>
  );
}
