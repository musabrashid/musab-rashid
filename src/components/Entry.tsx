"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Emphasized } from "@/components/Emphasized";
import { holdInPlace } from "@/lib/hold-in-place";
import { ENTRY_OPENED } from "@/lib/paper-plane";

/** Slightly longer than the `.entry-drop` transitions. */
const DROP_MILLISECONDS = 700;

/**
 * A line in a section that opens to show its bullets. Only one on the page is open at a time.
 * Leave out `title` when a heading above already names it, as with the roles at one company.
 */
export function Entry({
  title,
  note,
  when,
  bullets,
}: {
  title?: string;
  note: string;
  when?: string;
  bullets: string[];
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const Heading = title ? "h3" : "h4";
  const lastWord = note.lastIndexOf(" ") + 1;

  useEffect(() => {
    const closeForAnother = (event: Event) => {
      if (event.target !== buttonRef.current) setOpen(false);
    };
    document.addEventListener(ENTRY_OPENED, closeForAnother);
    return () => document.removeEventListener(ENTRY_OPENED, closeForAnother);
  }, []);

  return (
    <div>
      <Heading>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={(event) => {
            if (!open) {
              holdInPlace(event.currentTarget, DROP_MILLISECONDS);
              event.currentTarget.dispatchEvent(new CustomEvent(ENTRY_OPENED, { bubbles: true }));
            }
            setOpen(!open);
          }}
          className="quiet-row entry-line flex w-full cursor-pointer items-start justify-between gap-4 px-1.5 py-[0.1875rem] text-left"
        >
          <span className="min-w-0">
            {title && (
              <>
                <span>{title}</span>
                <span className="quiet-comma text-dim">, </span>
              </>
            )}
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
      </Heading>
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
