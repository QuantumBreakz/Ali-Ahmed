// MRZ check-digit validation (ICAO Doc 9303) for TD1 ID cards, TD2 cards and TD3 passports. Runs in the browser; nothing is sent anywhere.

export type Format = "TD1" | "TD2" | "TD3";
export interface FieldCheck {
  field: string;
  value: string;
  expected: string;
  found: string;
  ok: boolean;
}
export interface MrzResult {
  format: Format;
  documentCode: string;
  issuer: string;
  surname: string;
  givenNames: string;
  nationality: string;
  birthDate: string;
  sex: string;
  expiryDate: string;
  checks: FieldCheck[];
  valid: boolean;
}

const WEIGHTS = [7, 3, 1];

function charValue(c: string): number {
  if (c >= "0" && c <= "9") return c.charCodeAt(0) - 48;
  if (c >= "A" && c <= "Z") return c.charCodeAt(0) - 55; // A=10 … Z=35
  if (c === "<") return 0;
  throw new Error(`Character "${c}" can't appear in an MRZ`);
}

export function checkDigit(s: string): string {
  let sum = 0;
  for (let i = 0; i < s.length; i++) sum += charValue(s[i]) * WEIGHTS[i % 3];
  return String(sum % 10);
}

/** Uppercases, drops spaces and blank lines, and returns the MRZ lines. */
export function normalize(input: string): string[] {
  return input
    .toUpperCase()
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ""))
    .filter(Boolean);
}

export function detectFormat(lines: string[]): Format {
  const shape = lines.map((l) => l.length).join("x");
  if (shape === "44x44") return "TD3";
  if (shape === "36x36") return "TD2";
  if (shape === "30x30x30") return "TD1";
  throw new Error(
    `Expected 2 lines of 44 characters (passport), 2 of 36 (TD2 card) or 3 of 30 (ID card); got ${lines.length} line(s) of ${lines.map((l) => l.length).join(", ") || "0"}`
  );
}

function names(field: string) {
  const [surname = "", given = ""] = field.replace(/<+$/, "").split("<<");
  return { surname: surname.replace(/</g, " ").trim(), givenNames: given.replace(/</g, " ").trim() };
}

// A check digit of "<" is allowed only for an empty optional field.
function check(field: string, value: string, found: string): FieldCheck {
  const expected = /^<*$/.test(value) && found === "<" ? "<" : checkDigit(value);
  return { field, value, expected, found, ok: expected === found || (/^<*$/.test(value) && found === "0") };
}

export function validate(input: string): MrzResult {
  const lines = normalize(input);
  const format = detectFormat(lines);
  for (const l of lines) for (const c of l) charValue(c);
  const checks: FieldCheck[] = [];
  let r: Omit<MrzResult, "format" | "checks" | "valid">;

  if (format === "TD3" || format === "TD2") {
    const [l1, l2] = lines;
    const end = format === "TD3" ? 43 : 35; // position of the composite check digit
    checks.push(check("Document number", l2.slice(0, 9), l2[9]));
    checks.push(check("Date of birth", l2.slice(13, 19), l2[19]));
    checks.push(check("Expiry date", l2.slice(21, 27), l2[27]));
    if (format === "TD3") checks.push(check("Personal number", l2.slice(28, 42), l2[42]));
    checks.push(check("Composite", l2.slice(0, 10) + l2.slice(13, 20) + l2.slice(21, end), l2[end]));
    r = {
      documentCode: l1.slice(0, 2).replace(/</g, ""),
      issuer: l1.slice(2, 5).replace(/</g, ""),
      ...names(l1.slice(5)),
      nationality: l2.slice(10, 13).replace(/</g, ""),
      birthDate: l2.slice(13, 19),
      sex: l2[20],
      expiryDate: l2.slice(21, 27),
    };
  } else {
    const [l1, l2, l3] = lines;
    let docNumber = l1.slice(5, 14);
    let docCheck = l1[14];
    if (docCheck === "<") {
      // Document numbers longer than 9 characters continue in the optional field, followed by their check digit.
      const overflow = l1.slice(15).split("<")[0];
      docNumber += overflow.slice(0, -1);
      docCheck = overflow.slice(-1);
    }
    checks.push(check("Document number", docNumber, docCheck));
    checks.push(check("Date of birth", l2.slice(0, 6), l2[6]));
    checks.push(check("Expiry date", l2.slice(8, 14), l2[14]));
    checks.push(check("Composite", l1.slice(5, 30) + l2.slice(0, 7) + l2.slice(8, 15) + l2.slice(18, 29), l2[29]));
    r = {
      documentCode: l1.slice(0, 2).replace(/</g, ""),
      issuer: l1.slice(2, 5).replace(/</g, ""),
      ...names(l3),
      nationality: l2.slice(15, 18).replace(/</g, ""),
      birthDate: l2.slice(0, 6),
      sex: l2[7],
      expiryDate: l2.slice(8, 14),
    };
  }
  return { format, ...r, checks, valid: checks.every((c) => c.ok) };
}
