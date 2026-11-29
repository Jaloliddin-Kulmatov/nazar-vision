"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import DemoStage, { Panel } from "@/components/demo/DemoStage";
import { EventLog, useEventLog } from "@/components/demo/EventLog";
import { useModel } from "@/lib/demo/useModel";
import { mediapipeDetector, type Det } from "@/lib/demo/detectors";
import { drawBox } from "@/lib/demo/image";
import { pointInPolygon } from "@/lib/demo/zone";
import { ZoneUsage, type ZoneSummary } from "@/lib/demo/occupancy";
import type { Pt } from "@/lib/demo/tracker";
import { videos } from "@/lib/content";

const loadDetector = mediapipeDetector({ allow: ["person", "car", "truck", "bus", "motorcycle"], minScore: 0.35 });

const rect = (x1: number, y1: number, x2: number, y2: number): Pt[] => [
  { x: x1, y: y1 },
  { x: x2, y: y1 },
  { x: x2, y: y2 },
  { x: x1, y: y2 },
];

/** Starting zones for each sample clip; visitors redraw them with four clicks each. */
const PRESETS: Record<string, Pt[][]> = {
  warehouse: [rect(0.12, 0.55, 0.4, 0.8), rect(0.55, 0.5, 0.85, 0.85), rect(0.86, 0.5, 1, 0.8)],
  crowd: [rect(0.02, 0.55, 0.32, 0.98), rect(0.35, 0.55, 0.65, 0.98), rect(0.68, 0.55, 0.98, 0.98)],
  traffic: [rect(0.05, 0.45, 0.35, 0.8), rect(0.38, 0.45, 0.62, 0.8), rect(0.65, 0.45, 0.95, 0.8)],
};

const MAX_ZONES = 6;
const secs = (ms: number) => (ms >= 60_000 ? `${Math.floor(ms / 60_000)} min ${Math.round((ms % 60_000) / 1000)} s` : `${Math.round(ms / 1000)} s`);

function drawZones(ctx: CanvasRenderingContext2D, zones: Pt[][], busy: boolean[], draft: Pt[], label: (i: number) => string) {
  const { width: w, height: h } = ctx.canvas;
  const s = Math.max(1, w / 900);
  ctx.save();
  zones.forEach((z, i) => {
    ctx.beginPath();
    z.forEach((p, j) => (j ? ctx.lineTo(p.x * w, p.y * h) : ctx.moveTo(p.x * w, p.y * h)));
    ctx.closePath();
    ctx.fillStyle = busy[i] ? "rgba(255,159,67,0.25)" : "rgba(62,224,160,0.14)";
    ctx.fill();
    ctx.lineWidth = 3 * s;
    ctx.strokeStyle = busy[i] ? "#ff9f43" : "#3ee0a0";
    ctx.stroke();
    const text = label(i);
    ctx.font = `700 ${13 * s}px ui-sans-serif, system-ui`;
    const tw = ctx.measureText(text).width + 10 * s;
    const x = Math.min(...z.map((p) => p.x)) * w;
    const y = Math.min(...z.map((p) => p.y)) * h;
    ctx.fillStyle = busy[i] ? "#ff9f43" : "#3ee0a0";
    ctx.fillRect(x, y - 20 * s, tw, 20 * s);
    ctx.fillStyle = "#0b1424";
    ctx.fillText(text, x + 5 * s, y - 6 * s);
  });
  ctx.fillStyle = "#ffc629";
  for (const p of draft) {
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, 6 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export default function ZoneOccupancyDemo() {
  const t = useTranslations("demos.ui");
  const model = useModel(loadDetector);
  const [zones, setZones] = useState<Pt[][]>(PRESETS.warehouse);
  const [draft, setDraft] = useState<Pt[] | null>(null);
  const usage = useRef(new ZoneUsage(PRESETS.warehouse.length));
  const [stats, setStats] = useState<ZoneSummary[]>([]);
  const last = useRef(0);
  const log = useEventLog();

  const restart = (z: Pt[][]) => {
    usage.current = new ZoneUsage(z.length);
    setStats([]);
  };
  const applyPreset = (k: string) => {
    setZones(PRESETS[k]);
    setDraft(null);
    restart(PRESETS[k]);
  };

  const name = (i: number) => t("occZone", { n: i + 1 });
  const anchors = (dets: Det[], w: number, h: number) => dets.map((d) => ({ x: (d.x + d.w / 2) / w, y: (d.y + d.h * 0.92) / h }));
  const busyOf = (pts: Pt[]) => zones.map((z) => pts.some((p) => pointInPolygon(p, z)));

  const free = stats.length ? stats.filter((s) => !s.busy).length : zones.length;

  return (
    <DemoStage
      webcam
      size="7 MB"
      model={model}
      samples={[
        { key: "warehouseVideo", url: videos.warehouse, kind: "video", onSelect: () => applyPreset("warehouse") },
        { key: "crowdVideo", url: videos.crowd, kind: "video", onSelect: () => applyPreset("crowd") },
        { key: "trafficVideo", url: videos.traffic, kind: "video", onSelect: () => applyPreset("traffic") },
      ]}
      prepare={(mode) => model.get()!.prepare(mode)}
      onSourceChange={() => restart(zones)}
      onVideoFrame={(video, ctx, now) => {
        const { width: w, height: h } = ctx.canvas;
        const dets = model.get()!.detectFrame(video, now);
        const pts = anchors(dets, w, h);
        const busy = busyOf(pts);
        for (const e of usage.current.update(busy, now)) {
          if (e.kind === "start") log.add(t("occStart"), name(e.zone), "warn");
          else log.add(t("occEnd"), `${name(e.zone)} · ${secs(e.durationMs ?? 0)}`);
        }
        const sum = usage.current.summary(now);
        drawZones(ctx, zones, sum.map((s) => s.busy), draft ?? [], (i) => `${name(i)} · ${Math.round((sum[i]?.share ?? 0) * 100)}%`);
        dets.forEach((d, i) => drawBox(ctx, d.x, d.y, d.w, d.h, d.name, zones.some((z) => pointInPolygon(pts[i], z)) ? "#ff9f43" : "#a5b3c8"));
        if (now - last.current > 300) {
          last.current = now;
          setStats(sum);
        }
      }}
      onImage={async (input, ctx) => {
        const { width: w, height: h } = ctx.canvas;
        const dets = await model.get()!.detectImage(input);
        const pts = anchors(dets, w, h);
        const busy = busyOf(pts);
        drawZones(ctx, zones, busy, draft ?? [], (i) => `${name(i)} · ${busy[i] ? t("occBusy") : t("occFree")}`);
        dets.forEach((d) => drawBox(ctx, d.x, d.y, d.w, d.h, d.name, "#a5b3c8"));
        setStats(busy.map((b) => ({ busy: b, busyMs: 0, share: 0, currentMs: 0, visits: 0 })));
      }}
      rerunKey={`${JSON.stringify(zones)}|${draft?.length ?? -1}`}
      onCanvasClick={(p) => {
        if (!draft) return;
        const next = [...draft, p];
        if (next.length < 4) return setDraft(next);
        const z = [...zones, next].slice(-MAX_ZONES);
        setZones(z);
        setDraft(null);
        restart(z);
      }}
    >
      <Panel title={t("occStatus")}>
        <p className="font-display text-3xl font-bold text-cyan">
          {free} <span className="text-base font-normal text-muted">{t("occFreeOf", { n: zones.length })}</span>
        </p>
        <ul className="mt-3 space-y-1.5 text-sm">
          {zones.map((_, i) => {
            const s = stats[i];
            return (
              <li key={i} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg border border-line bg-bg-2 px-3 py-2">
                <span className={`size-2.5 rounded-full ${s?.busy ? "bg-amber" : "bg-lime"}`} aria-hidden="true" />
                <span>
                  {name(i)} <span className="text-dim">· {s?.busy ? `${t("occBusy")} ${secs(s.currentMs)}` : t("occFree")}</span>
                </span>
                <span className="tabular text-right text-muted" title={t("occShareHint")}>
                  {Math.round((s?.share ?? 0) * 100)}% · {s?.visits ?? 0}×
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-dim">{t("occShareHint")}</p>
      </Panel>
      <Panel title={t("occZones")}>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDraft([])}
            disabled={draft !== null}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan px-3 py-1.5 text-sm font-semibold text-bg hover:bg-cyan-hi disabled:opacity-50"
          >
            <Plus className="size-4" aria-hidden="true" /> {t("occAdd")}
          </button>
          <button
            type="button"
            onClick={() => {
              setZones([]);
              setDraft([]);
              restart([]);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-1.5 text-sm hover:border-text"
          >
            <Trash2 className="size-4" aria-hidden="true" /> {t("occClear")}
          </button>
          <button
            type="button"
            onClick={() => restart(zones)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-1.5 text-sm hover:border-text"
          >
            <RotateCcw className="size-4" aria-hidden="true" /> {t("resetCount")}
          </button>
        </div>
        <p className="mt-3 text-sm text-muted">{draft ? t("occDrawing", { n: draft.length }) : t("occHint")}</p>
      </Panel>
      <EventLog events={log.events} onClear={log.clear} name="zone-occupancy" />
    </DemoStage>
  );
}
