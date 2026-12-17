"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function ReportsPage() {
  const tNav = useTranslations("nav");
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [title, setTitle] = useState("Global Geospatial Situation Report");
  const [period, setPeriod] = useState("Last 7 days");
  const [region, setRegion] = useState("Global");
  const [sources, setSources] = useState(["USGS", "NASA EONET", "Open-Meteo", "NOAA NHC"]);

  function toggleSource(s: string) {
    setSources((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold text-[#E7EEF5]">
            <FileText className="h-5 w-5 text-[#00D4E8]" />
            {tNav("reports")}
          </h1>
          <p className="text-xs text-[#8C9EAF]">
            4-step printable / PDF situation report builder with explicit source attribution.
          </p>
        </div>
        <div className="flex gap-1 font-mono text-xs">
          {([1, 2, 3, 4] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`rounded-[6px] border px-2.5 py-1 cursor-pointer ${
                step === s
                  ? "border-[#00D4E8] bg-[#00D4E8]/15 text-[#00D4E8]"
                  : "border-[#233443] bg-[#0C1520] text-[#8C9EAF]"
              }`}
            >
              Step {s}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-5 space-y-4">
        {step === 1 ? (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold">1. Report Title</h2>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Report title"
            />
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs text-[#8C9EAF]" htmlFor="rep-period">
                2. Period
              </label>
              <select
                id="rep-period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="h-9 w-full rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
              >
                <option value="Last 24 hours">Last 24 hours</option>
                <option value="Last 7 days">Last 7 days</option>
                <option value="Last 30 days">Last 30 days</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-[#8C9EAF]" htmlFor="rep-region">
                Region
              </label>
              <select
                id="rep-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="h-9 w-full rounded-[8px] border border-[#233443] bg-[#060B12] px-3 text-xs text-[#E7EEF5]"
              >
                <option value="Global">Global</option>
                <option value="Europe">Europe</option>
                <option value="North America">North America</option>
                <option value="Asia">Asia</option>
              </select>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold">3. Data Sources Included</h2>
            <div className="flex flex-wrap gap-2">
              {["USGS", "NASA EONET", "NASA FIRMS", "Open-Meteo", "NOAA NHC"].map(
                (s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSource(s)}
                    className={`rounded-[6px] border px-3 py-1.5 text-xs cursor-pointer ${
                      sources.includes(s)
                        ? "border-[#00D4E8] bg-[#00D4E8]/15 text-[#00D4E8]"
                        : "border-[#233443] bg-[#121F2C] text-[#8C9EAF]"
                    }`}
                  >
                    {s}
                  </button>
                )
              )}
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge tone="success">Ready for Print / PDF</Badge>
              <Button
                variant="primary"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                Export PDF (Print)
              </Button>
            </div>
            <article className="rounded-[8px] border border-[#233443] bg-[#060B12] p-5 space-y-3 text-xs">
              <h3 className="text-lg font-semibold text-[#E7EEF5]">{title}</h3>
              <p className="font-mono text-[#8C9EAF]">
                Period: {period} · Region: {region}
              </p>
              <div>
                <strong className="text-[#E7EEF5]">Sources:</strong>{" "}
                <span className="text-[#8C9EAF]">{sources.join(", ")}</span>
              </div>
              <div className="border-t border-[#233443] pt-3 text-[#8C9EAF]">
                <strong className="text-[#E7EEF5]">Methodology:</strong> All
                records preserve upstream provider IDs and observation timestamps.
                FIRMS thermal hotspots are not equated to unique fires, and
                unverified burned-area or alert estimates are omitted.
              </div>
            </article>
          </div>
        ) : null}

        <div className="flex justify-between pt-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={step <= 1}
            onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
          >
            Previous
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={step >= 4}
            onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
