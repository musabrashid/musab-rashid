"use client";

import { useId, useState } from "react";
import { Emphasized } from "@/components/Emphasized";
import type { Role as RoleData } from "@/data/resume";

export function Role({ role }: { role: RoleData }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div>
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="quiet-row flex w-full cursor-pointer items-baseline justify-between gap-4 px-1.5 py-[0.1875rem] text-left"
        >
          <span className="min-w-0">
            {role.title.slice(0, role.title.lastIndexOf(" ") + 1)}
            <span className="whitespace-nowrap">
              {role.title.slice(role.title.lastIndexOf(" ") + 1)}
              <span
                aria-hidden="true"
                className={`ml-1.5 inline-block text-dim transition-transform ${open ? "rotate-90" : ""}`}
              >
                ›
              </span>
            </span>
          </span>
          <span className="shrink-0 text-dim tabular-nums">
            {role.start} – {role.end}
          </span>
        </button>
      </h4>
      <ul
        id={panelId}
        hidden={!open}
        className="mt-1 space-y-2 px-1.5 pb-2 text-dim"
      >
        {role.bullets.map((bullet) => (
          <li key={bullet}>
            <Emphasized text={bullet} />
          </li>
        ))}
      </ul>
    </div>
  );
}
