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
    <section id={id} className="page-shell pt-10">
      <div className="section-grid">
        <h2 className="text-dim sm:pt-[0.1875rem]">{title}</h2>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

/** A row with its main text on the left and a quiet detail, such as dates, on the right. */
export function Line({
  children,
  aside,
}: {
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-1.5">
      <div className="min-w-0">{children}</div>
      {aside ? (
        <p className="shrink-0 text-dim tabular-nums">{aside}</p>
      ) : null}
    </div>
  );
}
