import type { ReactNode } from "react";
import { Logo, type LogoName } from "@/components/Logo";
import { SiteLink } from "@/components/SiteLink";

/** Sets a logo in a narrow column to the left, level with the first line of `children`. */
export function WithLogo({
  logo,
  href,
  children,
}: {
  logo: LogoName;
  href: string;
  children: ReactNode;
}) {
  return (
    <div className="relative pl-6">
      <SiteLink href={href} className="absolute top-[0.3125rem] left-1.5 size-4">
        <Logo name={logo} />
      </SiteLink>
      {children}
    </div>
  );
}
