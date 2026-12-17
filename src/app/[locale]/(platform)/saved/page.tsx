"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Bookmark, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/states";
import {
  DEFAULT_SAVED_STORE,
  loadSavedStore,
  saveSavedStore,
  type SavedStore,
} from "@/lib/storage/saved";

export default function SavedPage() {
  const tNav = useTranslations("nav");
  const [store, setStore] = useState<SavedStore>(DEFAULT_SAVED_STORE);

  useEffect(() => {
    setStore(loadSavedStore());
  }, []);

  function removeEvent(id: number) {
    const next: SavedStore = {
      ...store,
      events: store.events.filter((e) => e.id !== id),
    };
    setStore(next);
    saveSavedStore(next);
  }

  function clearAll() {
    const next: SavedStore = { version: 1, events: [], searches: [] };
    setStore(next);
    saveSavedStore(next);
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
            <Bookmark className="h-5 w-5 text-[#00D4E8]" />
            {tNav("saved")}
          </h1>
          <p className="text-xs text-[#8C9EAF]">
            Stored locally in your browser (versioned schema, no account required).
          </p>
        </div>
        {store.events.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={clearAll}>
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </Button>
        ) : null}
      </div>

      {store.events.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="space-y-2">
          {store.events.map((ev) => (
            <li
              key={ev.id}
              className="flex items-center justify-between gap-3 rounded-[10px] border border-[#233443] bg-[#0C1520] px-4 py-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <Badge tone="primary">{ev.eventType}</Badge>
                <Link
                  href={`/events/${ev.id}`}
                  className="font-medium text-[#E7EEF5] hover:text-[#00D4E8]"
                >
                  {ev.title}
                </Link>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeEvent(ev.id)}
                aria-label={`Remove ${ev.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
