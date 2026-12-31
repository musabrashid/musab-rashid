"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Emphasized } from "@/components/Emphasized";
import { SiteLink } from "@/components/SiteLink";
import { holdInPlace } from "@/lib/hold-in-place";
import { ENTRY_OPENED } from "@/lib/paper-plane";

/** Slightly longer than the `.entry-drop` transitions. */
const DROP_MILLISECONDS = 700;

/**
 * A line in a section that opens to show its bullets. Only one on the page is open at a time.
 * Leave out `title` when a heading above already names it, as with the roles at one company.
 * `titleHref` and `noteHref` turn that part of the line into a link to an outside site.
 */
export function Entry({
  title,
  titleHref,
  note,
  noteHref,
  when,
  bullets,
}: {
  title?: string;
  titleHref?: string;
  note: string;
  noteHref?: string;
  when?: string;
  bullets: string[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();
  const Heading = title ? "h3" : "h4";
  const lastWord = note.lastIndexOf(" ") + 1;

  useEffect(() => {
    const closeForAnother = (event: Event) => {
      if (!(event.target instanceof Node) || !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener(ENTRY_OPENED, closeForAnother);
    return () => document.removeEventListener(ENTRY_OPENED, closeForAnother);
  }, []);

  function toggle() {
    const button = buttonRef.current;
    if (!button) return;
    if (!open) {
      holdInPlace(button, DROP_MILLISECONDS);
      button.dispatchEvent(new CustomEvent(ENTRY_OPENED, { bubbles: true }));
    }
    setOpen(!open);
  }

  const chevron = (
    <span
      aria-hidden="true"
      className={`ml-1.5 inline-block transition-transform duration-200 ${open ? "rotate-90" : ""}`}
    >
      ›
    </span>
  );

  const noteBody = (
    <>
      {note.slice(0, lastWord)}
      <span className="whitespace-nowrap">{note.slice(lastWord)}</span>
    </>
  );

  const whenText = when && (
    <span className="entry-when shrink-0 text-dim tabular-nums whitespace-nowrap">{when}</span>
  );

  const rowClass =
    "quiet-row entry-line flex w-full cursor-pointer items-start justify-between gap-4 px-1.5 py-[0.1875rem] text-left";

  // A span, not a button, so a long degree can wrap onto the next line the way plain text does.
  const toggleProps = {
    ref: buttonRef,
    role: "button" as const,
    tabIndex: 0,
    "aria-expanded": open,
    "aria-controls": panelId,
    onClick: toggle,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    },
  };

  return (
    <div ref={rootRef}>
      <Heading>
        {titleHref || noteHref ? (
          <div
            className={`${rowClass} entry-split`}
            onClick={(event) => {
              if (!(event.target as HTMLElement).closest("a, button")) toggle();
            }}
          >
            <span className="min-w-0">
              {title &&
                (titleHref ? (
                  <SiteLink href={titleHref}>{title}</SiteLink>
                ) : (
                  <span {...toggleProps} className="cursor-pointer text-left">
                    {title}
                  </span>
                ))}
              {title && <span className="quiet-comma text-dim">, </span>}
              {noteHref ? (
                <span className="quiet-note">
                  <SiteLink href={noteHref}>{noteBody}</SiteLink>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={toggle}
                    className="cursor-pointer"
                  >
                    {chevron}
                  </button>
                </span>
              ) : (
                <span {...toggleProps} className="quiet-note cursor-pointer text-left">
                  {noteBody}
                  {chevron}
                </span>
              )}
            </span>
            {whenText}
          </div>
        ) : (
          <span {...toggleProps} className={rowClass}>
            <span className="min-w-0">
              {title && (
                <>
                  <span>{title}</span>
                  <span className="quiet-comma text-dim">, </span>
                </>
              )}
              <span className="quiet-note">
                {noteBody}
                {chevron}
              </span>
            </span>
            {whenText}
          </span>
        )}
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
