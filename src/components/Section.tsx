import type { ReactNode } from "react";

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="page-shell pt-6 first:pt-10">
      <div className="section-grid">
        <h2 className="text-dim sm:pt-[0.1875rem]">{title}</h2>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
