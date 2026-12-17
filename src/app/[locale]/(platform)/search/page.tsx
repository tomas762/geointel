"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Compass, MapPin, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { parseSearchQuery } from "@/lib/search/parser";

export default function SearchPage() {
  const tNav = useTranslations("nav");
  const [raw, setRaw] = useState("");
  const parsed = useMemo(() => parseSearchQuery(raw), [raw]);

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
          <Search className="h-5 w-5 text-[#00D4E8]" />
          {tNav("search")}
        </h1>
        <p className="text-xs text-[#8C9EAF]">
          Search by coordinates (e.g. 38.72, -9.14), event ID (EONET_27088), city, or keyword.
        </p>
      </div>

      <Input
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder="38.72, -9.14 · EONET_27088 · Lisbon · Japan..."
        aria-label="Global search query"
      />

      {parsed.kind === "coords" ? (
        <div className="rounded-[10px] border border-[#00D4E8]/40 bg-[#0C1520] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Badge tone="primary">Coordinates Detected</Badge>
            <span className="font-mono text-xs text-[#E7EEF5]">
              {parsed.lat.toFixed(4)}, {parsed.lon.toFixed(4)}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/map?lat=${parsed.lat}&lon=${parsed.lon}&zoom=10`}
              className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-[#00D4E8] px-3 text-xs font-medium text-[#060B12]"
            >
              <Compass className="h-3.5 w-3.5" />
              Open on 2D Map
            </Link>
            <Link
              href={`/weather?lat=${parsed.lat}&lon=${parsed.lon}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#233443] bg-[#121F2C] px-3 text-xs text-[#E7EEF5]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" />
              Check Weather
            </Link>
          </div>
        </div>
      ) : null}

      {parsed.kind === "event_id" ? (
        <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Badge tone="primary">Event ID</Badge>
            <span className="font-mono text-xs text-[#E7EEF5]">{parsed.id}</span>
          </div>
          <Link
            href={`/events?q=${encodeURIComponent(parsed.id)}`}
            className="inline-flex h-8 items-center rounded-[6px] bg-[#00D4E8] px-3 text-xs font-medium text-[#060B12]"
          >
            Find in Event Explorer
          </Link>
        </div>
      ) : null}

      {parsed.kind === "text" ? (
        <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-3">
          <div className="text-xs text-[#8C9EAF]">
            Search across modules for <strong className="text-[#E7EEF5]">{parsed.query}</strong>:
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/events?q=${encodeURIComponent(parsed.query)}`}
              className="inline-flex h-8 items-center rounded-[6px] bg-[#00D4E8] px-3 text-xs font-medium text-[#060B12]"
            >
              Search Events
            </Link>
            <Link
              href={`/map?q=${encodeURIComponent(parsed.query)}`}
              className="inline-flex h-8 items-center rounded-[6px] border border-[#233443] bg-[#121F2C] px-3 text-xs text-[#E7EEF5]"
            >
              Filter on 2D Map
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
