export const currencies = ["TRY", "USD", "EUR"] as const;
export type Currency = (typeof currencies)[number];
export const currencyLabels: Record<Currency, string> = { TRY: "TL (₺)", USD: "Dolar ($)", EUR: "Euro (€)" };

export const emptyAmount = ",00";

/** Minor units as editable text, for example 66999 as "669,99". */
export function amountText(minor: number | null | undefined) {
  if (minor === null || minor === undefined) return emptyAmount;
  return `${Math.floor(minor / 100)},${String(minor % 100).padStart(2, "0")}`;
}

/** Returns minor units, null when nothing was entered, or NaN when the text is not an amount. */
export function parseAmount(input: string) {
  let text = input.replace(/\s/g, "");
  if (/^,?0{0,2}$/.test(text) && !text.startsWith("0")) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d{0,2})?$/.test(text)) text = text.replaceAll(".", "");
  const match = /^(\d{0,6})(?:[.,](\d{0,2}))?$/.exec(text);
  if (!match) return Number.NaN;
  return Number(match[1] || 0) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

const formats = new Map<string, Intl.NumberFormat>();
export function formatMoney(value: number, currency: Currency = "TRY", locale: "tr" | "en" = "tr") {
  const key = locale + currency;
  if (!formats.has(key)) formats.set(key, new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", { style: "currency", currency }));
  return formats.get(key)!.format(value);
}
