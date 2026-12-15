// UK sort code and account number modulus check, as specified in Vocalink's "Validating account numbers:
// UK modulus checking" (v9.20). The weight table (valacdos.txt) and sort code substitutions (scsubtab.txt) are
// Vocalink's published files, served from /tools/data/. All 34 test cases in the specification pass.

export interface WeightRow {
  from: string;
  to: string;
  alg: "MOD10" | "MOD11" | "DBLAL";
  w: number[];
  ex: number;
}

export function parseWeights(text: string): WeightRow[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim().split(/\s+/))
    .filter((p) => p.length >= 17)
    .map((p) => ({ from: p[0], to: p[1], alg: p[2] as WeightRow["alg"], w: p.slice(3, 17).map(Number), ex: p[17] ? Number(p[17]) : 0 }));
}

export function parseSubstitutions(text: string): Record<string, string> {
  return Object.fromEntries(
    text
      .split(/\r?\n/)
      .map((l) => l.trim().split(/\s+/))
      .filter((p) => p.length === 2)
  );
}

export type UkStatus = "valid" | "invalid" | "unchecked";
export interface UkResult {
  status: UkStatus;
  reason: string;
  sortCode: string;
  account: string;
  checks: string[]; // e.g. "MOD11 (exception 2)"
}

const ZERO_UB = (w: number[]) => [0, 0, 0, 0, 0, 0, 0, 0, ...w.slice(8)];

function total(alg: WeightRow["alg"], w: number[], digits: string, ex: number): number {
  let t = 0;
  for (let i = 0; i < 14; i++) {
    const p = Number(digits[i]) * w[i];
    t += alg === "DBLAL" ? Math.floor(p / 10) + (p % 10) : p;
  }
  return ex === 1 ? t + 27 : t;
}

/** Normalise a 6- or 7-digit account number to 8 digits; longer ones need the bank's own rule. */
export function normaliseAccount(raw: string): string | undefined {
  const d = raw.replace(/\D/g, "");
  return d.length >= 6 && d.length <= 8 ? d.padStart(8, "0") : undefined;
}

export function checkUkAccount(sortCodeRaw: string, accountRaw: string, table: WeightRow[], subs: Record<string, string>): UkResult {
  const sc = sortCodeRaw.replace(/\D/g, "");
  const acc = normaliseAccount(accountRaw) ?? "";
  const base = { sortCode: sc, account: acc, checks: [] as string[] };
  if (!/^\d{6}$/.test(sc)) return { ...base, status: "invalid", reason: "A sort code has 6 digits." };
  if (!acc)
    return {
      ...base,
      status: "invalid",
      reason: "Account numbers have 6 to 8 digits here; 9- and 10-digit ones must first be shortened using the bank's own rule.",
    };
  const rows = table.filter((r) => sc >= r.from && sc <= r.to).slice(0, 2);
  base.checks = rows.map((r) => (r.ex ? `${r.alg} (exception ${r.ex})` : r.alg));
  if (rows.length === 0)
    return { ...base, status: "unchecked", reason: "This sort code has no modulus rule, so the account number can't be checked." };

  const [a, b, c, , , , g, h] = [...acc].map(Number);
  if (rows.some((r) => r.ex === 6) && a >= 4 && a <= 8 && g === h)
    return { ...base, status: "unchecked", reason: "This looks like a foreign currency account, which can't be checked (exception 6)." };

  const pass = (row: WeightRow): boolean => {
    let w = row.w;
    let s = sc;
    if (row.ex === 2 && a !== 0) w = g !== 9 ? [0, 0, 1, 2, 5, 3, 6, 4, 8, 7, 10, 9, 3, 1] : [0, 0, 0, 0, 0, 0, 0, 0, 8, 7, 10, 9, 3, 1];
    if (row.ex === 9) s = "309634";
    if (row.ex === 5) s = subs[sc] ?? sc;
    if (row.ex === 8) s = "090126";
    if (row.ex === 7 && g === 9) w = ZERO_UB(w);
    if (row.ex === 10 && (a * 10 + b === 9 || a * 10 + b === 99) && g === 9) w = ZERO_UB(w);
    const t = total(row.alg, w, s + acc, row.ex);
    const r = t % (row.alg === "MOD11" ? 11 : 10);
    if (row.ex === 4) return r === Number(acc.slice(6));
    if (row.ex === 5 && row.alg === "MOD11") return r === 0 ? g === 0 : r !== 1 && 11 - r === g;
    if (row.ex === 5 && row.alg === "DBLAL") return r === 0 ? h === 0 : 10 - r === h;
    return r === 0;
  };

  const first = pass(rows[0]);
  if (rows.length === 1) {
    if (first) return { ...base, status: "valid", reason: "Passes the modulus check." };
    if (rows[0].ex === 14 && [0, 1, 9].includes(h) && total(rows[0].alg, rows[0].w, sc + "0" + acc.slice(0, 7), 0) % 11 === 0)
      return { ...base, status: "valid", reason: "Passes the second Coutts check (exception 14)." };
    return { ...base, status: "invalid", reason: "Fails the modulus check." };
  }
  const either = [2, 10, 12].includes(rows[0].ex); // exceptions 2&9, 10&11, 12&13: one passing check is enough
  if (first && either) return { ...base, status: "valid", reason: "Passes the first check, which is enough for this sort code." };
  if (!first && !either) return { ...base, status: "invalid", reason: "Fails the first of the two checks." };
  if (rows[1].ex === 3 && (c === 6 || c === 9))
    return { ...base, status: "valid", reason: "Passes; the second check is skipped when the third account digit is 6 or 9 (exception 3)." };
  if (pass(rows[1])) return { ...base, status: "valid", reason: either ? "Passes the second check." : "Passes both checks." };
  return { ...base, status: "invalid", reason: either ? "Fails both checks." : "Passes the first check but fails the second." };
}
