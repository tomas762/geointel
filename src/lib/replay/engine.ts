export type ReplaySpeed = 1 | 2 | 5 | 10;

export interface ReplayableEvent {
  id: number;
  eventType: string;
  title: string;
  occurredAt: string;
  lat: number;
  lon: number;
  mag?: number | null;
}

interface IndexedReplayEvent {
  event: ReplayableEvent;
  occurredMs: number;
}

export class ReplayEngine {
  private readonly sorted: IndexedReplayEvent[];
  public readonly startMs: number;
  public readonly endMs: number;
  public currentMs: number;
  public isPlaying = false;
  public speed: ReplaySpeed = 1;
  private readonly simMsPerRealMs: number;

  constructor(
    events: ReplayableEvent[],
    options: { simMsPerRealMs?: number } = {}
  ) {
    this.sorted = events
      .map((event) => ({
        event,
        occurredMs: new Date(event.occurredAt).getTime(),
      }))
      .filter((item) => !Number.isNaN(item.occurredMs))
      .sort((a, b) => a.occurredMs - b.occurredMs);

    if (this.sorted.length === 0) {
      const now = Date.now();
      this.startMs = now;
      this.endMs = now;
      this.currentMs = now;
    } else {
      this.startMs = this.sorted[0]!.occurredMs;
      this.endMs = this.sorted[this.sorted.length - 1]!.occurredMs;
      this.currentMs = this.startMs;
    }

    // Default: 1 real second = 1 hour of simulation at 1x speed (3,600,000 ms / 1,000 ms = 3600)
    this.simMsPerRealMs = options.simMsPerRealMs ?? 3600;
  }

  public seek(timestampMs: number): number {
    this.currentMs = Math.min(this.endMs, Math.max(this.startMs, timestampMs));
    return this.currentMs;
  }

  public play(): void {
    if (this.currentMs >= this.endMs) {
      this.currentMs = this.startMs;
    }
    this.isPlaying = true;
  }

  public pause(): void {
    this.isPlaying = false;
  }

  public toggle(): boolean {
    if (this.isPlaying) this.pause();
    else this.play();
    return this.isPlaying;
  }

  public setSpeed(speed: ReplaySpeed): void {
    this.speed = speed;
  }

  public tick(elapsedRealMs: number): number {
    if (!this.isPlaying || elapsedRealMs <= 0) return this.currentMs;
    const next = this.currentMs + elapsedRealMs * this.speed * this.simMsPerRealMs;
    if (next >= this.endMs) {
      this.currentMs = this.endMs;
      this.isPlaying = false;
    } else {
      this.currentMs = next;
    }
    return this.currentMs;
  }

  /**
   * Returns all events with occurredMs <= timestampMs using binary search.
   */
  public visibleAt(timestampMs: number = this.currentMs): ReplayableEvent[] {
    if (this.sorted.length === 0) return [];
    let lo = 0;
    let hi = this.sorted.length - 1;
    let lastIdx = -1;

    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.sorted[mid]!.occurredMs <= timestampMs) {
        lastIdx = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    if (lastIdx < 0) return [];
    return this.sorted.slice(0, lastIdx + 1).map((item) => item.event);
  }
}
