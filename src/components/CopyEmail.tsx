"use client";

import { useEffect, useRef, useState } from "react";

/** Copies the address. If the browser blocks that, it opens a mail draft instead. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <button type="button" className="quiet-link copy-email w-full cursor-pointer text-left" onClick={copy}>
      <span aria-live="polite">{copied ? "Copied" : "Email"}</span>
      <span className="quiet-comma text-dim">, </span>
      <span className="quiet-note">{email}</span>
    </button>
  );
}
