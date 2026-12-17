"use client";

import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Download, RotateCcw } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { parseEventsExplorerFilters } from "@/lib/events/filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, Skeleton } from "@/components/feedback/states";
import {
  EventDetailPanel,
  type GeoEventSummary,
} from "@/components/map/event-detail-panel";

export interface ExplorerEventRow extends GeoEventSummary {
  status: string;
}

const columnHelper = createColumnHelper<ExplorerEventRow>();

const EVENT_COLORS: Record<string, string> = {
  earthquake: "#FF5252",
  wildfire: "#FF8A24",
  volcano: "#A855F7",
  storm: "#299BFF",
  other: "#8C9EAF",
};

function projectLonLat(lon: number, lat: number) {
  return {
    x: ((lon + 180) / 360) * 360,
    y: ((90 - lat) / 180) * 180,
  };
}

export function EventsExplorerView({
  initialItems,
  initialTotal,
}: {
  initialItems: ExplorerEventRow[];
  initialTotal: number;
}) {
  const tNav = useTranslations("nav");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = useMemo(() => {
    const obj: Record<string, string> = {};
    searchParams.forEach((v, k) => {
      obj[k] = v;
    });
    return parseEventsExplorerFilters(obj);
  }, [searchParams]);

  const [selected, setSelected] = useState<ExplorerEventRow | null>(null);
  const parentRef = useRef<HTMLDivElement | null>(null);

  const apiQuery = useMemo(() => {
    const p = new URLSearchParams();
    if (filters.type !== "all") p.set("type", filters.type);
    if (filters.source !== "all") p.set("source", filters.source);
    if (filters.minMag > 0) p.set("minMag", String(filters.minMag));
    if (filters.q) p.set("q", filters.q);
    p.set("sort", filters.sort);
    p.set("page", String(filters.page));
    p.set("pageSize", String(filters.pageSize));
    return p.toString();
  }, [filters]);

  const { data, isFetching } = useQuery<{
    items: ExplorerEventRow[];
    total: number;
  }>({
    queryKey: ["events-explorer", apiQuery],
    queryFn: async () => {
      const res = await fetch(`/api/events?${apiQuery}`);
      const json = (await res.json()) as {
        data: Array<{
          id: number;
          source: string;
          externalId: string;
          eventType: string;
          title: string;
          status: string;
          occurredAt: string;
          lat: number;
          lon: number;
          sourceUrl: string | null;
          earthquake?: { mag: number | null; depthKm: number | null } | null;
        }>;
        meta: { total?: number };
      };
      return {
        items: (json.data ?? []).map((r) => ({
          id: r.id,
          source: r.source,
          externalId: r.externalId,
          eventType: r.eventType,
          title: r.title,
          status: r.status,
          occurredAt: r.occurredAt,
          lat: r.lat,
          lon: r.lon,
          sourceUrl: r.sourceUrl,
          mag: r.earthquake?.mag ?? null,
          depthKm: r.earthquake?.depthKm ?? null,
        })),
        total: json.meta?.total ?? 0,
      };
    },
    initialData:
      searchParams.toString() === ""
        ? { items: initialItems, total: initialTotal }
        : undefined,
  });

  const rowsData = data?.items ?? initialItems;
  const totalCount = data?.total ?? initialTotal;
  const totalPages = Math.max(1, Math.ceil(totalCount / filters.pageSize));

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value && value !== "all" && value !== "0") next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    router.replace(`${pathname}?${next.toString()}`);
  }

  function clearFilters() {
    router.replace(pathname);
  }

  const columns = useMemo(
    () => [
      columnHelper.accessor("occurredAt", {
        header: "UTC",
        cell: (info) => (
          <span className="font-mono text-xs text-[#8C9EAF]">
            {new Date(info.getValue()).toISOString().slice(5, 16).replace("T", " ")}
          </span>
        ),
      }),
      columnHelper.accessor("eventType", {
        header: "Type",
        cell: (info) => {
          const v = info.getValue();
          const tone =
            v === "earthquake"
              ? "earthquake"
              : v === "wildfire"
                ? "wildfire"
                : v === "volcano"
                  ? "volcano"
                  : v === "storm"
                    ? "storm"
                    : "neutral";
          return <Badge tone={tone}>{v}</Badge>;
        },
      }),
      columnHelper.accessor("title", {
        header: "Event / Location",
        cell: (info) => (
          <span className="line-clamp-1 text-xs text-[#E7EEF5]">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor("mag", {
        header: "Metric",
        cell: (info) => {
          const m = info.getValue();
          return (
            <span className="font-mono text-xs">
              {typeof m === "number" ? `M ${m.toFixed(1)}` : "—"}
            </span>
          );
        },
      }),
      columnHelper.accessor("source", {
        header: "Source",
        cell: (info) => (
          <span className="font-mono text-xs uppercase text-[#8C9EAF]">
            {info.getValue()}
          </span>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: rowsData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const { rows } = table.getRowModel();

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 46,
    overscan: 8,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#E7EEF5]">
            {tNav("events")}
          </h1>
          <p className="font-mono text-xs text-[#8C9EAF]">
            {totalCount} indexed events
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </Button>
          <Link
            href={`/exports?${apiQuery}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#233443] bg-[#121F2C] px-3 text-xs text-[#E7EEF5] hover:border-[#00D4E8]/60"
          >
            <Download className="h-3.5 w-3.5 text-[#00D4E8]" />
            Export
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          value={filters.q}
          onChange={(e) => updateParam("q", e.target.value)}
          placeholder="Search title or place..."
          aria-label="Search events"
        />

        <select
          aria-label="Event type"
          value={filters.type}
          onChange={(e) => updateParam("type", e.target.value)}
          className="h-9 rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
        >
          <option value="all">All types</option>
          <option value="earthquake">Earthquake</option>
          <option value="wildfire">Wildfire</option>
          <option value="volcano">Volcano</option>
          <option value="storm">Storm</option>
        </select>

        <select
          aria-label="Data source"
          value={filters.source}
          onChange={(e) => updateParam("source", e.target.value)}
          className="h-9 rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
        >
          <option value="all">All sources</option>
          <option value="usgs">USGS</option>
          <option value="eonet">EONET</option>
          <option value="noaa">NOAA</option>
        </select>

        <select
          aria-label="Minimum magnitude"
          value={String(filters.minMag)}
          onChange={(e) => updateParam("minMag", e.target.value)}
          className="h-9 rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
        >
          <option value="0">Any magnitude (USGS)</option>
          <option value="2.5">M ≥ 2.5</option>
          <option value="4.5">M ≥ 4.5</option>
          <option value="6">M ≥ 6.0</option>
        </select>

        <select
          aria-label="Sort order"
          value={filters.sort}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="h-9 rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
        >
          <option value="occurred_desc">Newest first</option>
          <option value="occurred_asc">Oldest first</option>
          <option value="mag_desc">Highest magnitude</option>
        </select>
      </div>

      {/* Main Layout */}
      <div className="flex flex-col gap-4 xl:flex-row">
        <div className="flex-1 space-y-3 min-w-0">
          {isFetching ? (
            <Skeleton className="h-80 w-full" />
          ) : rows.length === 0 ? (
            <EmptyState onClear={clearFilters} />
          ) : (
            <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] overflow-hidden">
              <div
                ref={parentRef}
                className="max-h-[460px] overflow-auto"
              >
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 z-10 border-b border-[#233443] bg-[#121F2C]">
                    {table.getHeaderGroups().map((hg) => (
                      <tr key={hg.id}>
                        {hg.headers.map((h) => (
                          <th
                            key={h.id}
                            className="px-3 py-2.5 text-xs font-medium uppercase tracking-wider text-[#8C9EAF]"
                          >
                            {flexRender(
                              h.column.columnDef.header,
                              h.getContext()
                            )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody>
                    {rowVirtualizer.getVirtualItems().map((vRow) => {
                      const row = rows[vRow.index]!;
                      const isSelected = selected?.id === row.original.id;
                      return (
                        <tr
                          key={row.id}
                          onClick={() => setSelected(row.original)}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelected(row.original);
                            }
                          }}
                          className={`border-b border-[#233443]/60 cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-[#00D4E8]/12"
                              : "hover:bg-[#121F2C]"
                          }`}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <td key={cell.id} className="px-3 py-2.5">
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-[#233443] bg-[#121F2C]/40 px-4 py-2 text-xs text-[#8C9EAF]">
                <span>
                  Page {filters.page} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={filters.page <= 1}
                    onClick={() => updateParam("page", String(filters.page - 1))}
                  >
                    Prev
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={filters.page >= totalPages}
                    onClick={() => updateParam("page", String(filters.page + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mini-map + Detail */}
        <div className="w-full xl:w-[360px] shrink-0 space-y-4">
          <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-3">
            <div className="mb-2 text-xs font-semibold text-[#E7EEF5]">
              Event Locations
            </div>
            <svg
              viewBox="0 0 360 180"
              className="h-44 w-full rounded-[6px] border border-[#233443] bg-[#060B12]"
            >
              {rowsData.map((ev) => {
                const { x, y } = projectLonLat(ev.lon, ev.lat);
                const active = selected?.id === ev.id;
                return (
                  <circle
                    key={ev.id}
                    cx={x}
                    cy={y}
                    r={active ? 5.5 : 3}
                    fill={EVENT_COLORS[ev.eventType] ?? "#8C9EAF"}
                    stroke={active ? "#00D4E8" : "none"}
                    strokeWidth={active ? 2 : 0}
                  />
                );
              })}
            </svg>
          </div>
          <EventDetailPanel event={selected} onClose={() => setSelected(null)} />
        </div>
      </div>
    </div>
  );
}
