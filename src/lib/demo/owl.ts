"use client";

import { transformers } from "@/lib/demo/hf";
import { hfProgress, type Progress } from "@/lib/demo/useModel";
import type { Det } from "@/lib/demo/detectors";
import type { Box } from "@/lib/demo/ppe";

export type Finder = (input: HTMLCanvasElement, labels: string[]) => Promise<Det[]>;

/** OWLv2 finds objects described in plain words, with no training: the core of a fast PPE pilot. */
export async function loadOwl(onProgress: Progress): Promise<Finder> {
  const t = await transformers();
  const pipe = await t.pipeline("zero-shot-object-detection", "onnx-community/owlv2-base-patch16-ensemble-ONNX", {
    dtype: "q8",
    progress_callback: hfProgress(onProgress),
  });
  type Out = { score: number; label: string; box: { xmin: number; ymin: number; xmax: number; ymax: number } }[];
  return async (input, labels) => {
    const out = (await pipe(t.RawImage.fromCanvas(input), labels, { threshold: 0.05 })) as unknown as Out;
    return out.map((d) => ({
      name: d.label,
      score: d.score,
      x: d.box.xmin,
      y: d.box.ymin,
      w: d.box.xmax - d.box.xmin,
      h: d.box.ymax - d.box.ymin,
    }));
  };
}

export /** Drop overlapping duplicates of the same label (keep the higher score). */
function dedupe(dets: Det[]): Det[] {
  const iou = (a: Box, b: Box) => {
    const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
    const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const i = x * y;
    return i / (a.w * a.h + b.w * b.h - i || 1);
  };
  const kept: Det[] = [];
  for (const d of [...dets].sort((a, b) => b.score - a.score)) {
    if (!kept.some((k) => k.name === d.name && iou(k, d) > 0.5)) kept.push(d);
  }
  return kept;
}

