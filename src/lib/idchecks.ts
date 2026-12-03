// Format and checksum checks for Pakistani CNIC numbers, IBANs and payment card numbers. Pure functions; they run in the browser.

const URDU_DIGITS = "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩";
const toAsciiDigits = (s: string) => s.replace(/[۰-۹٠-٩]/g, (c) => String(URDU_DIGITS.indexOf(c) % 10));

export const CNIC_REGIONS: Record<string, string> = {
  "1": "Khyber Pakhtunkhwa",
  "2": "FATA (now part of Khyber Pakhtunkhwa)",
  "3": "Punjab",
  "4": "Sindh",
  "5": "Balochistan",
  "6": "Islamabad",
  "7": "Gilgit-Baltistan",
};

export interface Cnic {
  cnic: string;
  region: string;
  localityCode: string;
  gender: "male" | "female";
}

/** Validates the format of a Pakistani CNIC number. CNICs have no check digit, so a valid format can still be a wrong number. */
export function parseCnic(raw: string): Cnic {
  const text = toAsciiDigits(raw.trim());
  if (!/^\d{5}-?\d{7}-?\d$/.test(text) || ![0, 2].includes((text.match(/-/g) ?? []).length))
    throw new Error("Not a CNIC number: expect 13 digits, written 12345-1234567-1 or 1234512345671");
  const d = text.replace(/-/g, "");
  return {
    cnic: `${d.slice(0, 5)}-${d.slice(5, 12)}-${d[12]}`,
    region: CNIC_REGIONS[d[0]] ?? "unknown",
    localityCode: d.slice(0, 5),
    gender: Number(d[12]) % 2 ? "male" : "female",
  };
}

// IBAN lengths for common countries (ISO 13616 registry); others are checked for the general 15–34 range.
const IBAN_LENGTH: Record<string, number> = {
  AE: 23,
  AT: 20,
  BE: 16,
  BH: 22,
  CH: 21,
  DE: 22,
  DK: 18,
  EG: 29,
  ES: 24,
  FI: 18,
  FR: 27,
  GB: 22,
  IE: 22,
  IT: 27,
  JO: 30,
  KW: 30,
  LU: 20,
  NL: 18,
  NO: 15,
  OM: 23,
  PK: 24,
  PL: 28,
  PT: 25,
  QA: 29,
  SA: 24,
  SE: 24,
  TR: 26,
};

export interface IbanResult {
  iban: string;
  country: string;
  expectedLength?: number;
  lengthOk: boolean;
  checksumOk: boolean;
  valid: boolean;
}

/** ISO 7064 mod 97-10: move the first four characters to the end, letters become 10–35, the number mod 97 must be 1. */
export function checkIban(raw: string): IbanResult {
  const iban = raw.replace(/[\s-]/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) throw new Error("Not an IBAN: expect two letters, two check digits, then letters and digits");
  const country = iban.slice(0, 2);
  const expectedLength = IBAN_LENGTH[country];
  const lengthOk = expectedLength ? iban.length === expectedLength : iban.length >= 15 && iban.length <= 34;
  let remainder = 0;
  for (const c of iban.slice(4) + iban.slice(0, 4)) {
    const v = c >= "A" ? c.charCodeAt(0) - 55 : Number(c);
    remainder = Number(String(remainder) + String(v)) % 97;
  }
  const checksumOk = remainder === 1;
  return { iban: iban.replace(/(.{4})/g, "$1 ").trim(), country, expectedLength, lengthOk, checksumOk, valid: lengthOk && checksumOk };
}

export interface CardResult {
  number: string;
  network: string;
  luhnOk: boolean;
  lengthOk: boolean;
  valid: boolean;
}

export function luhnOk(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return sum % 10 === 0;
}

function network(d: string): string {
  if (/^4/.test(d)) return "Visa";
  if (/^(5[1-5]|2(2[2-9][1-9]|2[3-9]\d|[3-6]\d\d|7[01]\d|720))/.test(d)) return "Mastercard";
  if (/^3[47]/.test(d)) return "American Express";
  if (/^(6011|65|64[4-9])/.test(d)) return "Discover";
  if (/^62/.test(d)) return "UnionPay";
  return "unknown network";
}

// Weights 3, 7, 1 repeating; the weighted sum of all digits must be a multiple of 10. Used by US ABA routing numbers (9 digits)
// and Mexican CLABE account numbers (18 digits).
const weighted371Ok = (d: string) => [...d].reduce((s, c, i) => s + Number(c) * [3, 7, 1][i % 3], 0) % 10 === 0;

/** US ABA routing number: 9 digits with a 3-7-1 check digit. */
export function abaOk(raw: string): boolean {
  const d = raw.replace(/[\s-]/g, "");
  return /^\d{9}$/.test(d) && weighted371Ok(d);
}

/** Mexican CLABE: 18 digits with a 3-7-1 check digit (the 18th digit falls on weight 1). */
export function clabeOk(raw: string): boolean {
  const d = raw.replace(/[\s-]/g, "");
  return /^\d{18}$/.test(d) && weighted371Ok(d);
}

/** Luhn check for a payment card number. A pass means no typo was detected, not that the card exists. */
export function checkCard(raw: string): CardResult {
  const d = raw.replace(/[\s-]/g, "");
  if (!/^\d+$/.test(d)) throw new Error("A card number has only digits (spaces and dashes are ignored)");
  const lengthOk = d.length >= 12 && d.length <= 19;
  const ok = luhnOk(d);
  return { number: d.replace(/(.{4})/g, "$1 ").trim(), network: network(d), luhnOk: ok, lengthOk, valid: ok && lengthOk };
}
