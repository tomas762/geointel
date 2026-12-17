"use client";

import { useEffect } from "react";

export interface ShortcutOptions {
  key: string;
  ctrlOrMeta?: boolean;
  enabled?: boolean;
  onTrigger: (event: KeyboardEvent) => void;
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  const el = target as HTMLElement;
  const tag = el.tagName?.toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    return true;
  }
  return Boolean(el.isContentEditable);
}

export function useKeyboardShortcut({
  key,
  ctrlOrMeta = false,
  enabled = true,
  onTrigger,
}: ShortcutOptions) {
  useEffect(() => {
    if (!enabled) return;

    function handleKeyDown(event: KeyboardEvent) {
      const wantsMod = ctrlOrMeta;
      const hasMod = event.ctrlKey || event.metaKey;
      if (wantsMod && !hasMod) return;
      if (!wantsMod && hasMod) return;

      // Single-key shortcuts (without Ctrl/Meta) must never fire inside editable inputs.
      if (!wantsMod && isEditableTarget(event.target)) return;

      if (event.key.toLowerCase() === key.toLowerCase()) {
        event.preventDefault();
        onTrigger(event);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [key, ctrlOrMeta, enabled, onTrigger]);
}
