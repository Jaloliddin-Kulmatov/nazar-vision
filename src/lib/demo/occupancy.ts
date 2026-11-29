/**
 * How long each zone (desk, counter, loading dock, parking bay) is in use.
 * A zone switches between free and busy only after the new state has held for `debounceMs`,
 * so one missed or extra detection doesn't count as a visit.
 */

export type ZoneEvent = { zone: number; kind: "start" | "end"; at: number; durationMs?: number };
export type ZoneSummary = { busy: boolean; busyMs: number; share: number; currentMs: number; visits: number };

type Z = { on: boolean; changeSince: number | null; busyMs: number; onSince: number; visits: number };

export class ZoneUsage {
  private zones: Z[];
  private first: number | null = null;
  private last: number | null = null;

  constructor(
    count: number,
    private debounceMs = 800,
  ) {
    this.zones = Array.from({ length: count }, () => ({ on: false, changeSince: null, busyMs: 0, onSince: 0, visits: 0 }));
  }

  /** Feed whether each zone looks busy in this frame; returns zones that just started or ended. */
  update(busy: boolean[], now: number): ZoneEvent[] {
    this.first ??= now;
    const dt = this.last === null ? 0 : Math.max(0, now - this.last);
    this.last = now;
    const events: ZoneEvent[] = [];
    this.zones.forEach((z, i) => {
      if (z.on) z.busyMs += dt;
      const raw = Boolean(busy[i]);
      if (raw === z.on) {
        z.changeSince = null;
        return;
      }
      z.changeSince ??= now;
      if (now - z.changeSince < this.debounceMs) return;
      z.on = raw;
      z.changeSince = null;
      if (raw) {
        z.onSince = now;
        z.visits++;
        events.push({ zone: i, kind: "start", at: now });
      } else {
        events.push({ zone: i, kind: "end", at: now, durationMs: now - z.onSince });
      }
    });
    return events;
  }

  summary(now: number): ZoneSummary[] {
    const span = this.first === null ? 0 : now - this.first;
    return this.zones.map((z) => ({
      busy: z.on,
      busyMs: z.busyMs,
      share: span > 0 ? Math.min(1, z.busyMs / span) : 0,
      currentMs: z.on ? now - z.onSince : 0,
      visits: z.visits,
    }));
  }
}
