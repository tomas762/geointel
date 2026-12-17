"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Pause, Play, RotateCcw } from "lucide-react";
import {
  ReplayEngine,
  type ReplaySpeed,
  type ReplayableEvent,
} from "@/lib/replay/engine";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import { useUiStore } from "@/stores/ui-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LayerSelector } from "@/components/map/layer-selector";

const EVENT_COLORS: Record<string, string> = {
  earthquake: "#FF5252",
  wildfire: "#FF8A24",
  volcano: "#A855F7",
  storm: "#299BFF",
  other: "#8C9EAF",
};

function projectLonLat(lon: number, lat: number) {
  return {
    x: ((lon + 180) / 360) * 720,
    y: ((90 - lat) / 180) * 320,
  };
}

export function ReplayView({
  initialEvents,
}: {
  initialEvents: ReplayableEvent[];
}) {
  const tNav = useTranslations("nav");
  const layers = useUiStore((s) => s.layers);

  const engineRef = useRef<ReplayEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new ReplayEngine(initialEvents, {
      simMsPerRealMs: 14_400, // 4h per real second at 1x
    });
  }
  const engine = engineRef.current;

  const [currentMs, setCurrentMs] = useState(engine.startMs);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<ReplaySpeed>(1);

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = now - last;
      last = now;
      const next = engine.tick(dt);
      setCurrentMs(next);
      if (!engine.isPlaying) {
        setIsPlaying(false);
        return;
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, engine]);

  function togglePlayback() {
    const playing = engine.toggle();
    setIsPlaying(playing);
    setCurrentMs(engine.currentMs);
  }

  useKeyboardShortcut({
    key: " ",
    onTrigger: togglePlayback,
  });

  function handleSeek(nextMs: number) {
    engine.seek(nextMs);
    setCurrentMs(engine.currentMs);
  }

  function handleSpeed(nextSpeed: ReplaySpeed) {
    engine.setSpeed(nextSpeed);
    setSpeed(nextSpeed);
  }

  function handleReset() {
    engine.pause();
    engine.seek(engine.startMs);
    setIsPlaying(false);
    setCurrentMs(engine.startMs);
  }

  const visibleEvents = useMemo(() => {
    return engine.visibleAt(currentMs).filter((ev) => {
      if (ev.eventType === "earthquake") return layers.earthquakes;
      if (ev.eventType === "wildfire") return layers.wildfires;
      if (ev.eventType === "volcano") return layers.volcanoes;
      if (ev.eventType === "storm") return layers.storms;
      return true;
    });
  }, [engine, currentMs, layers]);

  const counts = useMemo(() => {
    let eq = 0,
      wf = 0,
      vol = 0,
      st = 0;
    for (const ev of visibleEvents) {
      if (ev.eventType === "earthquake") eq++;
      else if (ev.eventType === "wildfire") wf++;
      else if (ev.eventType === "volcano") vol++;
      else if (ev.eventType === "storm") st++;
    }
    return { eq, wf, vol, st };
  }, [visibleEvents]);

  const isAtEnd = currentMs >= engine.endMs;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-semibold text-[#E7EEF5]">
            {tNav("replay")}
          </h1>
          <Badge tone={isAtEnd ? "success" : "primary"}>
            {isAtEnd ? "Current State" : "Replay Mode"}
          </Badge>
        </div>
        <span className="font-mono text-xs text-[#00D4E8]">
          {new Date(currentMs).toISOString().replace("T", " ").slice(0, 19)} UTC
        </span>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="w-full lg:w-60 shrink-0 space-y-3">
          <LayerSelector />
          <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-3.5 space-y-2 text-xs">
            <div className="font-semibold text-[#E7EEF5]">
              Cumulative up to t
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-[#8C9EAF]">Visible</span>
              <span data-testid="replay-visible-count" className="text-[#E7EEF5]">
                {visibleEvents.length}
              </span>
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-[#FF5252]">Earthquakes</span>
              <span>{counts.eq}</span>
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-[#FF8A24]">Wildfires</span>
              <span>{counts.wf}</span>
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-[#299BFF]">Storms</span>
              <span>{counts.st}</span>
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-[#D8B4FE]">Volcanoes</span>
              <span>{counts.vol}</span>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          <div className="overflow-hidden rounded-[10px] border border-[#233443] bg-[#060B12]">
            <svg viewBox="0 0 720 320" className="h-[400px] w-full">
              {[120, 240, 360, 480, 600].map((x) => (
                <line key={x} x1={x} y1={0} x2={x} y2={320} stroke="#121F2C" />
              ))}
              {[80, 160, 240].map((y) => (
                <line key={y} x1={0} y1={y} x2={720} y2={y} stroke="#121F2C" />
              ))}
              {visibleEvents.map((ev) => {
                const { x, y } = projectLonLat(ev.lon, ev.lat);
                return (
                  <circle
                    key={ev.id}
                    cx={x}
                    cy={y}
                    r={ev.mag && ev.mag >= 5 ? 5 : 3}
                    fill={EVENT_COLORS[ev.eventType] ?? "#8C9EAF"}
                    fillOpacity={0.85}
                  >
                    <title>{ev.title}</title>
                  </circle>
                );
              })}
            </svg>
          </div>

          {/* Scrub & Transport Controls */}
          <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4 space-y-3">
            <input
              type="range"
              aria-label="Replay timeline scrub"
              min={engine.startMs}
              max={Math.max(engine.startMs + 1, engine.endMs)}
              value={currentMs}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="w-full accent-[#00D4E8] cursor-pointer"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={togglePlayback}
                  aria-label={isPlaying ? "Pause replay" : "Play replay"}
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  {isPlaying ? "Pause" : "Play"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleReset}
                  aria-label="Reset replay"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
                <span className="hidden sm:inline font-mono text-[11px] text-[#8C9EAF]">
                  Space = Play/Pause
                </span>
              </div>

              <div className="inline-flex rounded-[8px] border border-[#233443] bg-[#060B12] p-0.5 font-mono text-xs">
                {([1, 2, 5, 10] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSpeed(s)}
                    className={`rounded-[6px] px-2.5 py-1 cursor-pointer ${
                      speed === s
                        ? "bg-[#121F2C] text-[#00D4E8]"
                        : "text-[#8C9EAF]"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
