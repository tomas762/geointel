"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function ExportsPage() {
  const tNav = useTranslations("nav");
  const [format, setFormat] = useState<"csv" | "json" | "geojson">("geojson");
  const [type, setType] = useState("all");
  const [source, setSource] = useState("all");
  const [q, setQ] = useState("");

  const params = new URLSearchParams({ format });
  if (type !== "all") params.set("type", type);
  if (source !== "all") params.set("source", source);
  if (q.trim()) params.set("q", q.trim());
  const downloadHref = `/api/exports?${params.toString()}`;

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
          <Download className="h-5 w-5 text-[#00D4E8]" />
          {tNav("exports")}
        </h1>
        <p className="text-xs text-[#8C9EAF]">
          Export filtered geospatial events in CSV (formula-injection protected), JSON, or RFC 7946 GeoJSON.
        </p>
      </div>

      <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs text-[#8C9EAF]" htmlFor="exp-format">
              Format
            </label>
            <select
              id="exp-format"
              value={format}
              onChange={(e) =>
                setFormat(e.target.value as "csv" | "json" | "geojson")
              }
              className="h-9 w-full rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
            >
              <option value="geojson">GeoJSON (FeatureCollection)</option>
              <option value="csv">CSV (Spreadsheet-safe)</option>
              <option value="json">JSON</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#8C9EAF]" htmlFor="exp-type">
              Event Type
            </label>
            <select
              id="exp-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="h-9 w-full rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
            >
              <option value="all">All types</option>
              <option value="earthquake">Earthquake</option>
              <option value="wildfire">Wildfire</option>
              <option value="volcano">Volcano</option>
              <option value="storm">Storm</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#8C9EAF]" htmlFor="exp-source">
              Source
            </label>
            <select
              id="exp-source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="h-9 w-full rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
            >
              <option value="all">All sources</option>
              <option value="usgs">USGS</option>
              <option value="eonet">EONET</option>
              <option value="noaa">NOAA</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#8C9EAF]" htmlFor="exp-q">
              Keyword Filter
            </label>
            <Input
              id="exp-q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Optional title filter..."
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#233443] pt-4">
          <Badge tone="neutral">Live filtered stream</Badge>
          <a
            href={downloadHref}
            download
            className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#00D4E8] px-4 text-xs font-medium text-[#060B12] hover:bg-[#22D3EE]"
          >
            <Download className="h-3.5 w-3.5" />
            Download {format.toUpperCase()}
          </a>
        </div>
      </div>
    </div>
  );
}
