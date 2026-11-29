"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Worker } from "tesseract.js";
import { CheckCircle2, Copy, Check, EyeOff, XCircle } from "lucide-react";
import DemoStage, { Panel } from "@/components/demo/DemoStage";
import { useModel, type Progress } from "@/lib/demo/useModel";
import { buildTd1, buildTd3, parseMrz, type MrzResult } from "@/lib/demo/mrz";

const MRZ_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<";

/** Tesseract with only the characters an MRZ can contain (about 10 MB, cached after the first load). */
async function loadReader(onProgress: Progress): Promise<Worker> {
  const { createWorker, PSM } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    logger: (m: { status: string; progress: number }) => {
      if (m.status.includes("loading") || m.status.includes("initializ")) onProgress(m.progress);
    },
  });
  await worker.setParameters({ tessedit_char_whitelist: MRZ_CHARS, tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
  return worker;
}

/** A crop of the picture, enlarged and turned into high-contrast grey, which OCR reads far better. */
function prepare(input: HTMLCanvasElement, fromY: number, contrast = true): HTMLCanvasElement {
  const sy = Math.round(input.height * fromY);
  const sh = input.height - sy;
  const scale = Math.min(3, Math.max(1, 1800 / input.width));
  const c = document.createElement("canvas");
  c.width = Math.round(input.width * scale);
  c.height = Math.round(sh * scale);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(input, 0, sy, input.width, sh, 0, 0, c.width, c.height);
  if (!contrast) return c;
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = Math.max(0, Math.min(255, (g - 128) * 1.6 + 128));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Draws a clearly fake specimen document with a valid MRZ, so the demo works without anyone's real passport. */
function specimen(kind: "passport" | "id"): string {
  const td3 = kind === "passport";
  const c = document.createElement("canvas");
  c.width = td3 ? 1250 : 1000;
  c.height = td3 ? 880 : 630;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, "#e8efe9");
  grad.addColorStop(1, "#dfe7f0");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "rgba(200,40,40,0.13)";
  ctx.font = "900 140px Arial, sans-serif";
  ctx.save();
  ctx.translate(c.width / 2, c.height / 2 - 60);
  ctx.rotate(-0.35);
  ctx.textAlign = "center";
  ctx.fillText("SPECIMEN", 0, 0);
  ctx.restore();
  ctx.fillStyle = "#1d3b5c";
  ctx.font = "700 30px Arial, sans-serif";
  ctx.fillText(td3 ? "PASSPORT · PASPORT · SAMPLE ONLY" : "ID CARD · SAMPLE ONLY", 40, 60);
  ctx.fillStyle = "#c9d3dd";
  ctx.fillRect(40, 100, td3 ? 260 : 220, td3 ? 330 : 280);
  ctx.fillStyle = "#1b2430";
  ctx.font = "400 26px Arial, sans-serif";
  const rows = [["Surname", "NAMUNA"], ["Given names", "SPECIMEN TEST"], ["Nationality", "UZB"], ["Date of birth", "15.01.1990"], ["Sex", "M"], ["Expiry", "15.01.2035"]];
  rows.forEach(([k, v], i) => {
    ctx.fillStyle = "#5a6878";
    ctx.font = "400 20px Arial, sans-serif";
    ctx.fillText(k, td3 ? 340 : 300, 120 + i * (td3 ? 54 : 44));
    ctx.fillStyle = "#1b2430";
    ctx.font = "700 26px Arial, sans-serif";
    ctx.fillText(v, td3 ? 340 : 300, 146 + i * (td3 ? 54 : 44));
  });
  const fields = { type: td3 ? "P" : "ID", state: "UZB", surname: "NAMUNA", given: "SPECIMEN TEST", number: "FA0000001", nationality: "UZB", birth: "900115", sex: "M", expiry: "350115" };
  const lines = td3 ? buildTd3(fields) : buildTd1(fields);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, c.height - (td3 ? 190 : 230), c.width, td3 ? 190 : 230);
  // One character per fixed cell in a clean monospace face: OCR reads this far better than Courier.
  ctx.fillStyle = "#111";
  ctx.font = `700 ${td3 ? 38 : 40}px Menlo, Consolas, "DejaVu Sans Mono", monospace`;
  const cell = td3 ? 26.5 : 31;
  lines.forEach((l, row) => [...l].forEach((ch, i) => ctx.fillText(ch, 30 + i * cell, c.height - (td3 ? 120 : 160) + row * 62)));
  return c.toDataURL("image/png");
}

const mask = (s: string, on: boolean) => (on ? s.replace(/[A-Z0-9]/g, (ch, i) => (i < 2 ? ch : "•")) : s);

export default function IdReaderDemo() {
  const t = useTranslations("demos.ui");
  const model = useModel(loadReader);
  const [result, setResult] = useState<MrzResult | null | "none">(null);
  const [hide, setHide] = useState(false);
  const [copied, setCopied] = useState(false);

  const rows: [string, string][] =
    result && result !== "none"
      ? [
          [t("idFields.type"), result.documentType],
          [t("idFields.state"), result.issuingState],
          [t("idFields.surname"), mask(result.surname, hide)],
          [t("idFields.given"), mask(result.givenNames, hide)],
          [t("idFields.number"), mask(result.number, hide)],
          [t("idFields.nationality"), result.nationality],
          [t("idFields.birth"), hide ? "••••-••-••" : result.birthDate],
          [t("idFields.sex"), result.sex],
          [t("idFields.expiry"), result.expiryDate],
        ]
      : [];

  return (
    <DemoStage
      webcam={false}
      size="10 MB"
      model={model}
      maxSide={1600}
      autoStart
      samples={[
        { key: "passportSpecimen", url: () => specimen("passport") },
        { key: "idSpecimen", url: () => specimen("id") },
      ]}
      onSourceChange={() => setResult(null)}
      onImage={async (input, ctx) => {
        const worker = model.get()!;
        let found: MrzResult | null = null;
        // The MRZ sits at the bottom of the page; try that first, then the whole picture.
        const score = (r: MrzResult | null) => (r ? Object.values(r.checks).filter(Boolean).length : -1);
        attempts: for (const fromY of [0.55, 0.3, 0]) {
          for (const contrast of [true, false]) {
            const { data } = await worker.recognize(prepare(input, fromY, contrast));
            const r = parseMrz(data.text);
            if (score(r) > score(found)) found = r;
            if (found?.valid) break attempts;
          }
        }
        const s = Math.max(1, ctx.canvas.width / 900);
        ctx.save();
        ctx.lineWidth = 4 * s;
        ctx.strokeStyle = found?.valid ? "#3ee0a0" : found ? "#ff9f43" : "#ff5d6c";
        ctx.strokeRect(2 * s, ctx.canvas.height * 0.55, ctx.canvas.width - 4 * s, ctx.canvas.height * 0.45 - 2 * s);
        ctx.restore();
        setResult(found ?? "none");
      }}
    >
      <Panel title={t("idResult")}>
        {result === null ? (
          <p className="text-sm text-muted">{t("noResults")}</p>
        ) : result === "none" ? (
          <p className="text-sm text-muted">{t("idNone")}</p>
        ) : (
          <>
            <div
              role="status"
              className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-semibold ${result.valid ? "border-lime/40 bg-lime/5 text-lime" : "border-amber bg-amber/10 text-amber"}`}
            >
              {result.valid ? <CheckCircle2 className="size-5" aria-hidden="true" /> : <XCircle className="size-5" aria-hidden="true" />}
              {result.valid ? t("idValid", { format: result.format }) : t("idInvalid")}
            </div>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-muted">{k}</dt>
                  <dd className="tabular break-all font-medium">{v || "—"}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-3 flex flex-wrap gap-1.5 text-xs">
              {(Object.keys(result.checks) as (keyof MrzResult["checks"])[]).map((k) => (
                <li key={k} className={`rounded px-1.5 py-0.5 ${result.checks[k] ? "bg-lime/10 text-lime" : "bg-danger/10 text-danger"}`}>
                  {result.checks[k] ? "✓" : "✗"} {t(`idChecks.${k}`)}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setHide((h) => !h)}
                aria-pressed={hide}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-1.5 text-sm hover:border-text"
              >
                <EyeOff className="size-4" aria-hidden="true" /> {t("idHide")}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const { lines: _lines, ...data } = result;
                  void _lines;
                  await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-1.5 text-sm hover:border-text"
              >
                {copied ? <Check className="size-4 text-lime" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />} JSON
              </button>
            </div>
          </>
        )}
      </Panel>
      <Panel title={t("idHowTitle")}>
        <p className="text-sm text-muted">{t("idHow")}</p>
        <p className="mt-3 text-xs text-dim">{t("idPrivacy")}</p>
      </Panel>
    </DemoStage>
  );
}
