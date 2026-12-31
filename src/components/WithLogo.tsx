import type { ReactNode } from "react";
import { Logo, type LogoName } from "@/components/Logo";

/** Sets a logo in a narrow column to the left, level with the first line of `children`. */
export function WithLogo({ logo, children }: { logo: LogoName; children: ReactNode }) {
  return (
    <div className="relative pl-6">
      <Logo name={logo} className="absolute top-[0.3125rem] left-1.5" />
      {children}
    </div>
  );
}
