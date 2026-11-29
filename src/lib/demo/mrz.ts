/**
 * Machine-readable zone (MRZ) of passports and ID cards (ICAO 9303), read from noisy OCR text.
 *
 *   TD3 (passports):  2 lines × 44 characters
 *   TD1 (ID cards):   3 lines × 30 characters
 *
 * Every key field carries a check digit, so a correct read can be proven, not just guessed.
 */

export type MrzFormat = "TD3" | "TD1";
export type MrzResult = {
  format: MrzFormat;
  documentType: string;
  issuingState: string;
  surname: string;
  givenNames: string;
  number: string;
  nationality: string;
  birthDate: string;
  sex: string;
  expiryDate: string;
  checks: { number: boolean; birth: boolean; expiry: boolean; composite: boolean };
  valid: boolean;
  lines: string[];
};

const value = (c: string) => (c === "<" ? 0 : c >= "0" && c <= "9" ? Number(c) : c.charCodeAt(0) - 55);

/** ICAO check digit: weights 7, 3, 1 repeating, sum modulo 10. */
export function checkDigit(s: string): string {
  const w = [7, 3, 1];
  let sum = 0;
  for (let i = 0; i < s.length; i++) sum += value(s[i]) * w[i % 3];
  return String(sum % 10);
}

const TO_DIGIT: Record<string, string> = { O: "0", Q: "0", D: "0", I: "1", L: "1", Z: "2", S: "5", B: "8", G: "6", T: "7" };
const TO_LETTER: Record<string, string> = { "0": "O", "1": "I", "2": "Z", "5": "S", "8": "B", "6": "G" };
const digits = (s: string) => s.replace(/[^0-9<]/g, (c) => TO_DIGIT[c] ?? c);
const letters = (s: string) => s.replace(/[0-9]/g, (c) => TO_LETTER[c] ?? c);

/** Clean one OCR line: capitals only, the usual stand-ins for "<" turned back into "<". */
export function cleanLine(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[«‹＜]/g, "<")
    .replace(/\s+/g, "")
    .replace(/[^A-Z0-9<]/g, "");
}

/**
 * OCR often reads the "<" filler as K, L or C. A run of those letters mixed with "<" at the end of a line,
 * or an optional-data field made only of them, is filler.
 */
export function fixFiller(line: string): string {
  return line.replace(/[<KLC]{3,}$/, (run) => (run.includes("<") ? "<".repeat(run.length) : run));
}
const fillerField = (s: string) => (/^[<KLC]+$/.test(s) && s.includes("<") ? "<".repeat(s.length) : s);

const fit = (s: string, n: number) => (s.length >= n ? s.slice(0, n) : s + "<".repeat(n - s.length));

function date(yymmdd: string, kind: "birth" | "expiry", now = new Date()): string {
  if (!/^\d{6}$/.test(yymmdd)) return "";
  const yy = Number(yymmdd.slice(0, 2));
  const cur = now.getFullYear() % 100;
  const century = kind === "birth" ? (yy > cur ? 1900 : 2000) : yy >= 70 ? 1900 : 2000;
  return `${century + yy}-${yymmdd.slice(2, 4)}-${yymmdd.slice(4, 6)}`;
}

/** "SURNAME<<GIVEN<NAMES<<<" → ["SURNAME", "GIVEN NAMES"]. A run of K or C at the end is usually misread filler. */
function names(field: string): [string, string] {
  const trimmed = field.replace(/[<KC]{3,}$/, "").replace(/<+$/, "");
  const [sur, ...rest] = trimmed.split("<<");
  const tidy = (s: string) => letters(s).replace(/<+/g, " ").trim();
  return [tidy(sur ?? ""), tidy(rest.join(" "))];
}

/**
 * Many document numbers are two letters then digits (FA1234567). If the number doesn't check out as read,
 * try reading everything after the first two characters as digits (O→0, I→1…) and keep it only if it does.
 */
function fixNumber(num: string, check: string): string {
  if (checkDigit(num) === digits(check)) return num;
  const alt = num.slice(0, 2) + digits(num.slice(2));
  return checkDigit(alt) === digits(check) ? alt : num;
}

function parseTd3(rawL1: string, rawL2: string): MrzResult {
  const l1 = fixFiller(rawL1);
  const l2a = rawL2.slice(0, 28) + fillerField(rawL2.slice(28, 42)) + rawL2.slice(42);
  const l2 = fixNumber(l2a.slice(0, 9), l2a[9]) + l2a.slice(9);
  const [surname, givenNames] = names(l1.slice(5));
  const number = l2.slice(0, 9);
  const birth = digits(l2.slice(13, 19));
  const expiry = digits(l2.slice(21, 27));
  const checks = {
    number: checkDigit(number) === digits(l2[9]),
    birth: checkDigit(birth) === digits(l2[19]),
    expiry: checkDigit(expiry) === digits(l2[27]),
    composite: checkDigit(number + digits(l2[9]) + birth + digits(l2[19]) + expiry + digits(l2[27]) + l2.slice(28, 43)) === digits(l2[43]),
  };
  return {
    format: "TD3",
    documentType: l1.slice(0, 2).replace(/</g, ""),
    issuingState: letters(l1.slice(2, 5)).replace(/</g, ""),
    surname,
    givenNames,
    number: number.replace(/</g, ""),
    nationality: letters(l2.slice(10, 13)).replace(/</g, ""),
    birthDate: date(birth, "birth"),
    sex: l2[20] === "<" ? "X" : l2[20],
    expiryDate: date(expiry, "expiry"),
    checks,
    valid: Object.values(checks).every(Boolean),
    lines: [l1, l2],
  };
}

function parseTd1(rawL1: string, rawL2: string, rawL3: string): MrzResult {
  const l1a = rawL1.slice(0, 15) + fillerField(rawL1.slice(15, 30));
  const l1 = l1a.slice(0, 5) + fixNumber(l1a.slice(5, 14), l1a[14]) + l1a.slice(14);
  const l2 = rawL2.slice(0, 18) + fillerField(rawL2.slice(18, 29)) + rawL2.slice(29);
  const l3 = fixFiller(rawL3);
  const [surname, givenNames] = names(l3);
  const number = l1.slice(5, 14);
  const birth = digits(l2.slice(0, 6));
  const expiry = digits(l2.slice(8, 14));
  const checks = {
    number: checkDigit(number) === digits(l1[14]),
    birth: checkDigit(birth) === digits(l2[6]),
    expiry: checkDigit(expiry) === digits(l2[14]),
    composite: checkDigit(l1.slice(5, 30) + birth + digits(l2[6]) + expiry + digits(l2[14]) + l2.slice(18, 29)) === digits(l2[29]),
  };
  return {
    format: "TD1",
    documentType: l1.slice(0, 2).replace(/</g, ""),
    issuingState: letters(l1.slice(2, 5)).replace(/</g, ""),
    surname,
    givenNames,
    number: number.replace(/</g, ""),
    nationality: letters(l2.slice(15, 18)).replace(/</g, ""),
    birthDate: date(birth, "birth"),
    sex: l2[7] === "<" ? "X" : l2[7],
    expiryDate: date(expiry, "expiry"),
    checks,
    valid: Object.values(checks).every(Boolean),
    lines: [l1, l2, l3],
  };
}

/** Finds and reads an MRZ in OCR output. Prefers a read whose check digits all pass. */
export function parseMrz(text: string): MrzResult | null {
  const lines = text
    .split(/\r?\n/)
    .map(cleanLine)
    .filter((l) => l.length >= 26 && (l.match(/</g) ?? []).length >= 2);
  // Candidates carry how many characters were changed to get them; fewer changes win ties.
  const found: { r: MrzResult; edits: number }[] = [];
  // A line one character too long usually has a stray character: try without each one.
  const variants = (l: string, n: number): [string, number][] => {
    if (l.length <= n) return [[fit(l, n), 0]];
    const out = new Map<string, number>([[l.slice(0, n), l.length - n]]);
    for (let i = 0; i < l.length; i++) {
      const v = (l.slice(0, i) + l.slice(i + 1)).slice(0, n);
      if (!out.has(v)) out.set(v, l.length - n);
    }
    return [...out];
  };
  for (let i = 0; i < lines.length; i++) {
    const a = lines[i];
    const b = lines[i + 1];
    const c = lines[i + 2];
    if (b && a.length >= 38 && b.length >= 38) {
      for (const [vb, e] of variants(b, 44)) found.push({ r: parseTd3(fit(a, 44), vb), edits: e });
    }
    if (b && c && a.length <= 34 && b.length <= 34 && c.length <= 34) {
      // Vary one line at a time, never both: trying every combination makes a chance match too likely.
      const [a0] = variants(a, 30)[0];
      const [b0] = variants(b, 30)[0];
      const ea = Math.max(0, a.length - 30);
      const eb = Math.max(0, b.length - 30);
      for (const [va, e] of variants(a, 30)) found.push({ r: parseTd1(va, b0, fit(c, 30)), edits: e + eb });
      for (const [vb, e] of variants(b, 30)) found.push({ r: parseTd1(a0, vb, fit(c, 30)), edits: ea + e });
    }
  }
  if (!found.length) return null;
  // Each passing check digit is worth much more than one edit, but an edit is never free.
  const score = (x: { r: MrzResult; edits: number }) => Object.values(x.r.checks).filter(Boolean).length * 10 - x.edits * 4;
  return found.sort((x, y) => score(y) - score(x))[0].r;
}

/** Builds a valid TD3 MRZ (used for the generated specimen and in tests). */
export function buildTd3(f: { type: string; state: string; surname: string; given: string; number: string; nationality: string; birth: string; sex: string; expiry: string }): [string, string] {
  const name = `${f.surname}<<${f.given.replace(/ /g, "<")}`;
  const l1 = fit(`${fit(f.type, 2)}${f.state}${name}`, 44);
  const num = fit(f.number, 9);
  const opt = "<".repeat(14);
  const part = `${num}${checkDigit(num)}${f.nationality}${f.birth}${checkDigit(f.birth)}${f.sex}${f.expiry}${checkDigit(f.expiry)}${opt}${checkDigit(opt)}`;
  const composite = checkDigit(part.slice(0, 10) + part.slice(13, 20) + part.slice(21, 43));
  return [l1, part + composite];
}

/** Builds a valid TD1 MRZ (ID-card size). */
export function buildTd1(f: { type: string; state: string; surname: string; given: string; number: string; nationality: string; birth: string; sex: string; expiry: string }): [string, string, string] {
  const num = fit(f.number, 9);
  const l1 = fit(`${fit(f.type, 2)}${f.state}${num}${checkDigit(num)}`, 30);
  const head = `${f.birth}${checkDigit(f.birth)}${f.sex}${f.expiry}${checkDigit(f.expiry)}${f.nationality}`;
  const l2body = fit(head, 29);
  const composite = checkDigit(l1.slice(5, 30) + l2body.slice(0, 7) + l2body.slice(8, 15) + l2body.slice(18, 29));
  const l3 = fit(`${f.surname}<<${f.given.replace(/ /g, "<")}`, 30);
  return [l1, l2body + composite, l3];
}
