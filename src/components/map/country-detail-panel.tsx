"use client";

import { useState } from "react";
import { Flag, MapPin, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { CitySummary } from "./city-detail-panel";

export interface CountrySummary {
  name: string;
  isoA2: string;
  continent: string | null;
  lat: number;
  lon: number;
  cities: CitySummary[];
}

export function CountryDetailPanel({
  country,
  onClose,
  onSelectCity,
}: {
  country: CountrySummary | null;
  onClose: () => void;
  onSelectCity: (city: CitySummary) => void;
}) {
  const [citySearch, setCitySearch] = useState("");
  const [extraResults, setExtraResults] = useState<CitySummary[]>([]);
  const [searching, setSearching] = useState(false);

  if (!country) return null;

  async function handleSearchCity(e: React.FormEvent) {
    e.preventDefault();
    const q = citySearch.trim();
    if (q.length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(
        `/api/geocode?q=${encodeURIComponent(`${q} ${country!.name}`)}`
      );
      const json = (await res.json()) as {
        data?: Array<{
          name: string;
          country?: string;
          latitude: number;
          longitude: number;
        }>;
      };
      setExtraResults(
        (json.data ?? []).map((r) => ({
          name: r.name,
          country: r.country ?? country!.name,
          region: null,
          lat: r.latitude,
          lon: r.longitude,
          popMax: null,
        }))
      );
    } catch {
      setExtraResults([]);
    } finally {
      setSearching(false);
    }
  }

  return (
    <aside
      aria-label="Country details"
      className="w-full lg:w-[350px] shrink-0 rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-4"
    >
      <div className="flex items-start justify-between gap-2">
        <Badge tone="primary">
          <Flag className="h-3 w-3" />
          Country · {country.isoA2}
        </Badge>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close country panel"
          className="rounded-[6px] p-1 text-[#8C9EAF] hover:bg-[#121F2C] hover:text-[#E7EEF5] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-[#E7EEF5]">{country.name}</h2>
        <p className="text-xs text-[#8C9EAF]">
          {country.continent ?? "Global"} · {country.cities.length} indexed cities
        </p>
      </div>

      {/* Search any city inside this country */}
      <form onSubmit={handleSearchCity} className="flex items-center gap-2">
        <Input
          value={citySearch}
          onChange={(e) => setCitySearch(e.target.value)}
          placeholder={`Search city in ${country.name}...`}
          aria-label={`Search city in ${country.name}`}
        />
        <Button type="submit" size="sm" variant="secondary" disabled={searching} aria-label="Search city">
          <Search className="h-3.5 w-3.5" />
        </Button>
      </form>

      {extraResults.length > 0 ? (
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#00D4E8]">
            Search Results
          </div>
          <ul className="space-y-1">
            {extraResults.map((c, idx) => (
              <li key={`${c.name}-${idx}`}>
                <button
                  type="button"
                  onClick={() => onSelectCity(c)}
                  className="flex w-full items-center justify-between rounded-[6px] border border-[#233443] bg-[#121F2C]/70 px-3 py-2 text-left text-xs hover:border-[#00D4E8] cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-[#E7EEF5]">
                    <MapPin className="h-3.5 w-3.5 text-[#00D4E8]" />
                    {c.name}
                  </span>
                  <span className="font-mono text-[11px] text-[#8C9EAF]">
                    {c.lat.toFixed(2)}, {c.lon.toFixed(2)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <div className="text-[11px] font-medium uppercase tracking-wider text-[#8C9EAF]">
          Major Cities (Click for Weather)
        </div>
        {country.cities.length === 0 ? (
          <p className="text-xs text-[#8C9EAF]">
            Use the search box above to inspect any city in {country.name}.
          </p>
        ) : (
          <ul className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
            {country.cities.map((c) => (
              <li key={`${c.name}-${c.lat}`}>
                <button
                  type="button"
                  onClick={() => onSelectCity(c)}
                  className="flex w-full items-center justify-between rounded-[6px] border border-[#233443] bg-[#121F2C]/50 px-3 py-2 text-left text-xs hover:border-[#00D4E8] cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium text-[#E7EEF5]">
                    <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" />
                    {c.name}
                  </span>
                  <span className="font-mono text-[11px] text-[#8C9EAF]">
                    {c.popMax ? `${Math.round(c.popMax / 1000)}k` : "—"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
