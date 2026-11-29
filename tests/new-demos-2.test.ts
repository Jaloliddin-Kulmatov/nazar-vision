import { describe, expect, it } from "vitest";
import { buildTd1, buildTd3, checkDigit, parseMrz } from "@/lib/demo/mrz";
import { ZoneUsage } from "@/lib/demo/occupancy";

const person = { type: "P", state: "UZB", surname: "NAMUNA", given: "SPECIMEN TEST", number: "FA0000001", nationality: "UZB", birth: "900115", sex: "M", expiry: "350115" };

describe("MRZ", () => {
  it("computes ICAO check digits (published example)", () => {
    // ICAO 9303 part 3 example: document number L898902C3 → 6, birth 740812 → 2, expiry 120415 → 9
    expect(checkDigit("L898902C3")).toBe("6");
    expect(checkDigit("740812")).toBe("2");
    expect(checkDigit("120415")).toBe("9");
  });

  it("reads the ICAO specimen passport", () => {
    const r = parseMrz("P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<\nL898902C36UTO7408122F1204159ZE184226B<<<<<10");
    expect(r).toMatchObject({ format: "TD3", surname: "ERIKSSON", givenNames: "ANNA MARIA", number: "L898902C3", nationality: "UTO", birthDate: "1974-08-12", sex: "F", valid: true });
  });

  it("round-trips a generated passport, even with OCR noise around it", () => {
    const [a, b] = buildTd3(person);
    expect(a).toHaveLength(44);
    expect(b).toHaveLength(44);
    const r = parseMrz(`REPUBLIC OF UZBEKISTAN\nPASSPORT\n${a.replace(/</g, "«")}\n ${b.slice(0, 20)} ${b.slice(20)} \n`);
    expect(r).toMatchObject({ surname: "NAMUNA", givenNames: "SPECIMEN TEST", number: "FA0000001", birthDate: "1990-01-15", expiryDate: "2035-01-15", valid: true });
  });

  it("fixes O/0 slips in dates and flags a wrong digit", () => {
    const [a, b] = buildTd3(person);
    expect(parseMrz(`${a}\n${b.slice(0, 13)}9OO115${b.slice(19)}`)?.checks.birth).toBe(true);
    const broken = parseMrz(`${a}\n${b.slice(0, 13)}900116${b.slice(19)}`);
    expect(broken?.checks.birth).toBe(false);
    expect(broken?.valid).toBe(false);
  });

  it("treats K/L/C misreads of the < filler as filler (real Tesseract output)", () => {
    const [a, b] = buildTd3({ ...person, given: "SPECIMEN TEST" });
    // The kind of noise Tesseract produced on the Courier rendering: "<" read as K and L.
    const noisyA = a.replace(/<{18}$/, "<<K<KLLLLLLLLLLLKL");
    const noisyB = b.slice(0, 28) + "<<<<<<<<K<K<<<" + b.slice(42);
    const r = parseMrz(`${noisyA}\n${noisyB}`);
    expect(r).toMatchObject({ givenNames: "SPECIMEN TEST", valid: true });
  });

  it("recovers when OCR inserts a stray character in line 2", () => {
    const [a, b] = buildTd3(person);
    expect(parseMrz(`${a}\n${b.slice(0, 2)}O${b.slice(2)}`)).toMatchObject({ number: "FA0000001", valid: true });
  });

  it("fixes O/D read for 0 in the digit part of a document number, when the check digit agrees", () => {
    const [l1, l2, l3] = buildTd1({ ...person, type: "ID" });
    const noisy = l1.slice(0, 7) + "OD" + l1.slice(9);
    expect(parseMrz([noisy, l2, l3].join("\n"))).toMatchObject({ number: "FA0000001", valid: true });
  });

  it("reads an ID card (TD1)", () => {
    const lines = buildTd1({ ...person, type: "ID" });
    lines.forEach((l) => expect(l).toHaveLength(30));
    expect(parseMrz(lines.join("\n"))).toMatchObject({ format: "TD1", surname: "NAMUNA", number: "FA0000001", valid: true });
  });

  it("returns null for ordinary text", () => {
    expect(parseMrz("Invoice 2026-117\nTotal 12 450 000 UZS")).toBeNull();
  });
});

describe("zone usage", () => {
  it("tracks busy time, share of time used and starts/ends per zone", () => {
    const u = new ZoneUsage(2);
    const events: string[] = [];
    for (let t = 0; t <= 10_000; t += 500) {
      const busy = [t >= 2000 && t < 6000, false];
      for (const e of u.update(busy, t)) events.push(`${e.zone}:${e.kind}`);
    }
    expect(events).toEqual(["0:start", "0:end"]);
    const [z0, z1] = u.summary(10_000);
    expect(z0.busyMs).toBe(4000);
    expect(Math.round(z0.share * 100)).toBe(40);
    expect(z1.busyMs).toBe(0);
  });

  it("ignores a one-frame flicker", () => {
    const u = new ZoneUsage(1, 800);
    const events: string[] = [];
    for (let t = 0; t <= 5000; t += 200) for (const e of u.update([t === 1000], t)) events.push(e.kind);
    expect(events).toEqual([]);
  });
});

describe("use cases", () => {
  it("every use case's example sample exists in its demo", async () => {
    const { readFileSync } = await import("node:fs");
    const { useCases } = await import("@/lib/content");
    const loader = readFileSync("src/components/demo/DemoLoader.tsx", "utf8");
    for (const u of useCases.filter((x) => x.sample)) {
      const file = loader.match(new RegExp(`"?${u.demo}"?: dynamic\\(\\(\\) => import\\("@/components/demos/(\\w+)"\\)`))?.[1];
      expect(file, u.id).toBeTruthy();
      const src = readFileSync(`src/components/demos/${file}.tsx`, "utf8");
      expect(src.includes(`key: "${u.sample}"`), `${u.id} → ${u.demo} has sample ${u.sample}`).toBe(true);
    }
  });
});
