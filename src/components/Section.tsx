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
    <section id={id} className="page-shell pt-16 sm:pt-24">
      <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
        {title}
      </h2>
      <div className="mt-6 sm:mt-8">{children}</div>
    </section>
  );
}

export function Entry({
  label,
  sublabel,
  children,
}: {
  label: string;
  sublabel?: string;
  children: ReactNode;
}) {
  return (
    <article className="entry-grid border-t border-line py-8 sm:py-10">
      <div className="self-start min-[56rem]:sticky min-[56rem]:top-8">
        <h3 className="text-lg leading-snug font-semibold tracking-[-0.01em] text-balance">
          {label}
        </h3>
        {sublabel ? <p className="mt-1 text-muted">{sublabel}</p> : null}
      </div>
      <div>{children}</div>
    </article>
  );
}
