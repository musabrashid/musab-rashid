"use client";

import { useId, useState } from "react";
import { Emphasized } from "@/components/Emphasized";
import { ENTRY_OPENED } from "@/lib/paper-plane";

/** A line in a section that opens to show its bullets. */
export function Entry({
  title,
  note,
  when,
  bullets,
}: {
  title: string;
  note: string;
  when?: string;
  bullets: string[];
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const lastWord = note.lastIndexOf(" ") + 1;

  return (
    <div>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={(event) => {
            if (!open) {
              event.currentTarget.dispatchEvent(new CustomEvent(ENTRY_OPENED, { bubbles: true }));
            }
            setOpen(!open);
          }}
          className="quiet-row entry-line flex w-full cursor-pointer items-start justify-between gap-4 px-1.5 py-[0.1875rem] text-left"
        >
          <span className="min-w-0">
            <span>{title}</span>
            <span className="quiet-comma text-dim">, </span>
            <span className="quiet-note">
              {note.slice(0, lastWord)}
              <span className="whitespace-nowrap">
                {note.slice(lastWord)}
                <span
                  aria-hidden="true"
                  className={`ml-1.5 inline-block transition-transform duration-200 ${open ? "rotate-90" : ""}`}
                >
                  ›
                </span>
              </span>
            </span>
          </span>
          {when && (
            <span className="entry-when shrink-0 text-dim tabular-nums whitespace-nowrap">
              {when}
            </span>
          )}
        </button>
      </h3>
      <div
        id={panelId}
        className="entry-drop"
        data-open={open ? "true" : undefined}
        aria-hidden={!open}
      >
        <div>
          <ul className="mt-2 mr-1.5 mb-5 ml-1.5 space-y-3 border-l border-rule pl-4 text-dim">
            {bullets.map((bullet) => (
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
