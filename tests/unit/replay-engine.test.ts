import { describe, expect, it } from "vitest";
import { ReplayEngine, type ReplayableEvent } from "@/lib/replay/engine";

const sampleEvents: ReplayableEvent[] = [
  {
    id: 3,
    eventType: "wildfire",
    title: "Third",
    occurredAt: "2026-12-17T03:00:00Z",
    lat: 40,
    lon: -8,
  },
  {
    id: 1,
    eventType: "earthquake",
    title: "First",
    occurredAt: "2026-12-17T01:00:00Z",
    lat: 38,
    lon: -9,
  },
  {
    id: 2,
    eventType: "storm",
    title: "Second",
    occurredAt: "2026-12-17T02:00:00Z",
    lat: 20,
    lon: -60,
  },
];

describe("ReplayEngine", () => {
  it("sorts chronologically, clamps seek bounds, and handles boundary timestamps", () => {
    const engine = new ReplayEngine(sampleEvents);
    const t1 = new Date("2026-12-17T01:00:00Z").getTime();
    const t2 = new Date("2026-12-17T02:00:00Z").getTime();
    const t3 = new Date("2026-12-17T03:00:00Z").getTime();

    expect(engine.startMs).toBe(t1);
    expect(engine.endMs).toBe(t3);
    expect(engine.visibleAt(t1).map((e) => e.id)).toEqual([1]);
    expect(engine.visibleAt(t2).map((e) => e.id)).toEqual([1, 2]);

    // Clamp below start and above end
    expect(engine.seek(t1 - 10_000)).toBe(t1);
    expect(engine.seek(t3 + 10_000)).toBe(t3);
    expect(engine.visibleAt().map((e) => e.id)).toEqual([1, 2, 3]);

    // Seek backwards
    engine.seek(t1 + 1000);
    expect(engine.visibleAt().map((e) => e.id)).toEqual([1]);
  });

  it("advances according to speed (1/2/5/10) and auto-pauses at endMs", () => {
    // 1 real ms = 1000 sim ms at 1x -> 1000ms = 1,000,000ms (~16.6 min)
    const engine = new ReplayEngine(sampleEvents, { simMsPerRealMs: 1000 });
    engine.play();
    engine.setSpeed(5);
    engine.tick(720); // 720 * 5 * 1000 = 3,600,000 ms = 1 hour -> reaches t2
    expect(engine.visibleAt().map((e) => e.id)).toEqual([1, 2]);
    expect(engine.isPlaying).toBe(true);

    // Advance past t3 -> clamps to endMs and stops playing
    engine.setSpeed(10);
    engine.tick(1000);
    expect(engine.currentMs).toBe(engine.endMs);
    expect(engine.isPlaying).toBe(false);
  });

  it("handles empty event list safely", () => {
    const engine = new ReplayEngine([]);
    expect(engine.visibleAt()).toEqual([]);
    engine.play();
    engine.tick(500);
    expect(engine.isPlaying).toBe(false);
  });
});
