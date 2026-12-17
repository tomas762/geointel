"use client";

import { ExternalLink, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";

export interface GeoEventSummary {
  id: number;
  source: string;
  externalId: string;
  eventType: string;
  title: string;
  occurredAt: string;
  lat: number;
  lon: number;
  sourceUrl?: string | null;
  mag?: number | null;
  depthKm?: number | null;
}

export function EventDetailPanel({
  event,
  onClose,
}: {
  event: GeoEventSummary | null;
  onClose: () => void;
}) {
  if (!event) return null;

  const tone =
    event.eventType === "earthquake"
      ? "earthquake"
      : event.eventType === "wildfire"
        ? "wildfire"
        : event.eventType === "volcano"
          ? "volcano"
          : event.eventType === "storm"
            ? "storm"
            : "neutral";

  return (
    <aside
      aria-label="Event details"
      className="w-full lg:w-[340px] shrink-0 rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-4"
    >
      <div className="flex items-start justify-between gap-2">
        <Badge tone={tone}>{event.eventType}</Badge>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close detail panel"
          className="rounded-[6px] p-1 text-[#8C9EAF] hover:bg-[#121F2C] hover:text-[#E7EEF5] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div>
        <h2 className="text-base font-semibold text-[#E7EEF5]">{event.title}</h2>
        <p className="mt-1 font-mono text-xs text-[#8C9EAF]">
          {new Date(event.occurredAt).toISOString().replace("T", " ").slice(0, 19)} UTC
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded-[8px] border border-[#233443] bg-[#121F2C]/50 p-3 text-xs">
        <div>
          <dt className="text-[#8C9EAF]">Coordinates</dt>
          <dd className="mt-0.5 font-mono text-[#E7EEF5]">
            {event.lat.toFixed(3)}, {event.lon.toFixed(3)}
          </dd>
        </div>
        <div>
          <dt className="text-[#8C9EAF]">Source</dt>
          <dd className="mt-0.5 font-mono uppercase text-[#E7EEF5]">
            {event.source}
          </dd>
        </div>
        {typeof event.mag === "number" ? (
          <div>
            <dt className="text-[#8C9EAF]">Magnitude</dt>
            <dd className="mt-0.5 font-mono text-[#FF5252]">
              M {event.mag.toFixed(1)}
            </dd>
          </div>
        ) : null}
        {typeof event.depthKm === "number" ? (
          <div>
            <dt className="text-[#8C9EAF]">Depth</dt>
            <dd className="mt-0.5 font-mono text-[#E7EEF5]">
              {event.depthKm.toFixed(1)} km
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/events/${event.id}`}
          className="inline-flex h-9 flex-1 items-center justify-center rounded-[8px] bg-[#00D4E8] px-3 text-xs font-medium text-[#060B12] hover:bg-[#22D3EE]"
        >
          Full Event Page
        </Link>
        {event.sourceUrl ? (
          <a
            href={event.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#233443] bg-[#121F2C] px-3 text-xs text-[#E7EEF5] hover:border-[#00D4E8]/60"
          >
            Source
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : null}
      </div>
    </aside>
  );
}
