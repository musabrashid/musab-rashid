"use client";

import { useId, useState } from "react";
import { Emphasized } from "@/components/Emphasized";
import type { Role as RoleData } from "@/data/resume";
import { ROLE_OPENED } from "@/lib/paper-plane";

export function Role({ company, role }: { company: string; role: RoleData }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={(event) => {
            if (!open) {
              event.currentTarget.dispatchEvent(new CustomEvent(ROLE_OPENED, { bubbles: true }));
            }
            setOpen(!open);
          }}
          className="quiet-row role-line flex w-full cursor-pointer items-start justify-between gap-4 px-1.5 py-[0.1875rem] text-left"
        >
          <span className="min-w-0">
            <span>{company}</span>
            <span className="quiet-comma text-dim">, </span>
            <span className="quiet-note">
              {role.title.slice(0, role.title.lastIndexOf(" ") + 1)}
              <span className="whitespace-nowrap">
                {role.title.slice(role.title.lastIndexOf(" ") + 1)}
                <span
                  aria-hidden="true"
                  className={`ml-1.5 inline-block transition-transform duration-200 ${open ? "rotate-90" : ""}`}
                >
                  ›
                </span>
              </span>
            </span>
          </span>
          <span className="role-when shrink-0 text-dim tabular-nums whitespace-nowrap">
            {role.start} – {role.end}
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        className="role-drop"
        data-open={open ? "true" : undefined}
        aria-hidden={!open}
      >
        <div>
          <ul className="mt-2 mr-1.5 mb-5 ml-1.5 space-y-3 border-l border-rule pl-4 text-dim">
            {role.bullets.map((bullet) => (
              <li key={bullet}>
                <Emphasized text={bullet} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
