"use client";

import { useState } from "react";
import { Bookmark, Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EventActions({
  eventId,
  title,
  eventType,
}: {
  eventId: number;
  title: string;
  eventType: string;
}) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  function handleSave() {
    try {
      const raw = localStorage.getItem("geointel_saved_events");
      const list = raw ? (JSON.parse(raw) as Array<{ id: number; title: string; eventType: string }>) : [];
      if (!list.some((x) => x.id === eventId)) {
        list.unshift({ id: eventId, title, eventType });
        localStorage.setItem("geointel_saved_events", JSON.stringify(list.slice(0, 100)));
      }
      setSaved(true);
    } catch {
      // Ignore storage errors
    }
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="sm" onClick={handleSave}>
        {saved ? <Check className="h-3.5 w-3.5 text-[#22C98B]" /> : <Bookmark className="h-3.5 w-3.5" />}
        {saved ? "Saved" : "Save"}
      </Button>
      <Button variant="secondary" size="sm" onClick={handleShare}>
        {copied ? <Check className="h-3.5 w-3.5 text-[#22C98B]" /> : <Share2 className="h-3.5 w-3.5" />}
        {copied ? "Copied" : "Share"}
      </Button>
    </div>
  );
}
