"use client";

import { useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import DemoStage, { Panel } from "@/components/demo/DemoStage";
import { EventLog, useEventLog } from "@/components/demo/EventLog";
import { useModel } from "@/lib/demo/useModel";
import { dedupe, loadOwl } from "@/lib/demo/owl";
import type { Det } from "@/lib/demo/detectors";
import { videos } from "@/lib/content";

const COLORS = ["#ffc629", "#3ee0a0", "#6cb6ff", "#ff9f43"];

const parse = (s: string) => [...new Set(s.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean))].slice(0, 4);

/** Number each box so a person can check the count by eye. */
function drawNumbered(ctx: CanvasRenderingContext2D, dets: Det[], labels: string[]) {
  const s = Math.max(1, ctx.canvas.width / 900);
  const perLabel = new Map<string, number>();
  ctx.save();
  for (const d of dets) {
    const n = (perLabel.get(d.name) ?? 0) + 1;
    perLabel.set(d.name, n);
    const color = COLORS[Math.max(0, labels.indexOf(d.name)) % COLORS.length];
    ctx.lineWidth = 2.5 * s;
    ctx.strokeStyle = color;
    ctx.strokeRect(d.x, d.y, d.w, d.h);
    const tag = String(n);
    ctx.font = `700 ${12 * s}px ui-monospace, monospace`;
    const w = ctx.measureText(tag).width + 8 * s;
    ctx.fillStyle = color;
    ctx.fillRect(d.x, d.y, w, 16 * s);
    ctx.fillStyle = "#0b1424";
    ctx.fillText(tag, d.x + 4 * s, d.y + 12 * s);
  }
  ctx.restore();
}

export default function CountAnythingDemo() {
  const t = useTranslations("demos.ui");
  const model = useModel(loadOwl);
  const [draft, setDraft] = useState("cardboard box");
  const [labels, setLabels] = useState(parse("cardboard box"));
  const [threshold, setThreshold] = useState(0.2);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [ms, setMs] = useState<number | null>(null);
  const cache = useRef(new Map<string, Det[]>());
  const log = useEventLog();

  const apply = (s: string) => {
    setDraft(s);
    setLabels(parse(s));
  };

  return (
    <DemoStage
      webcam={false}
      size="163 MB"
      model={model}
      maxSide={1024}
      samples={[
        { key: "warehouseFrame", url: videos.warehouse, kind: "frame", at: 5, onSelect: () => apply("cardboard box, cable reel") },
        { key: "bottlesFrame", url: videos.conveyor, kind: "frame", at: 6, onSelect: () => apply("bottle") },
        { key: "crowdFrame", url: videos.crowd, kind: "frame", at: 2, onSelect: () => apply("person, bag") },
        { key: "trafficFrame", url: videos.traffic, kind: "frame", at: 3, onSelect: () => apply("car, bus, motorcycle") },
      ]}
      onSourceChange={() => {
        cache.current.clear();
        setCounts(null);
      }}
      onImage={async (input, ctx, imageId) => {
        if (!labels.length) return;
        const key = `${imageId}|${labels.join(",")}`;
        let all = cache.current.get(key);
        const fresh = !all;
        if (!all) {
          const t0 = performance.now();
          all = dedupe(await model.get()!(input, labels));
          setMs(performance.now() - t0);
          cache.current.set(key, all);
        }
        const kept = all.filter((d) => d.score >= threshold);
        drawNumbered(ctx, kept, labels);
        const c = Object.fromEntries(labels.map((l) => [l, kept.filter((d) => d.name === l).length]));
        setCounts(c);
        if (fresh) log.add(t("countEvent"), labels.map((l) => `${l}: ${c[l]}`).join(" · "));
      }}
      rerunKey={`${labels.join(",")}|${threshold}`}
    >
      <Panel title={t("countWhat")}>
        <form
          className="flex gap-2"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            setLabels(parse(draft));
          }}
        >
          <label className="sr-only" htmlFor="count-what">
            {t("countWhat")}
          </label>
          <input id="count-what" value={draft} onChange={(e) => setDraft(e.target.value)} className="field min-w-0 flex-1 text-sm" placeholder="cardboard box, sack" />
          <button type="submit" className="grid size-11 shrink-0 place-items-center rounded-lg bg-cyan text-bg hover:bg-cyan-hi" aria-label={t("countRun")}>
            <Search className="size-4" aria-hidden="true" />
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["pallet", "sack", "bottle", "egg", "sheep", "tyre"].map((p) => (
            <button key={p} type="button" onClick={() => apply(p)} className="rounded-md border border-line px-2 py-1 text-xs text-muted hover:border-line-strong hover:text-text">
              {p}
            </button>
          ))}
        </div>
        <label className="mt-4 block text-sm">
          <span className="flex justify-between text-muted">
            {t("countThreshold")} <span className="tabular text-text">{Math.round(threshold * 100)}%</span>
          </span>
          <input type="range" min={0.05} max={0.6} step={0.01} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="mt-2 w-full" />
        </label>
        <p className="mt-3 text-xs text-dim">{t("countNote")}</p>
      </Panel>
      <Panel title={t("results")}>
        {!counts ? (
          <p className="text-sm text-muted">{t("noResults")}</p>
        ) : (
          <ul className="grid grid-cols-2 gap-2">
            {labels.map((l, i) => (
              <li key={l} className="rounded-xl border border-line bg-bg-2 p-3 text-center">
                <p className="tabular font-display text-3xl font-bold" style={{ color: COLORS[i % COLORS.length] }}>
                  {counts[l] ?? 0}
                </p>
                <p className="mt-1 truncate text-xs text-muted">{l}</p>
              </li>
            ))}
          </ul>
        )}
        {ms !== null && counts && <p className="tabular mt-3 text-xs text-dim">{t("askTime", { s: (ms / 1000).toFixed(1) })}</p>}
      </Panel>
      <EventLog events={log.events} onClear={log.clear} name="count-anything" />
    </DemoStage>
  );
}
