"use client";

import type { ReactNode } from "react";

/** A link to an outside site that looks the same as the text around it. */
export function SiteLink({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`text-inherit no-underline ${className}`}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </a>
  );
}
