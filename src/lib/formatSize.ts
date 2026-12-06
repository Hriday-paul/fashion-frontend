import type { SizeFormat } from "@/types";

type SizeLike = Partial<Record<"title" | "UK" | "US" | "EU" | "FR" | "IT", string | null>> | null | undefined;

// The size shown to buyers, in the format the seller chose. LETTER sizes hold the same value in every format.
export function formatSize(size: SizeLike, format?: SizeFormat | null): string {
  if (!size) return "";
  if (!format || format === "LETTER") return size.US || size.title || "";
  const value = size[format];
  return value ? `${format} ${value}` : size.title || "";
}

// The UK equivalent shown next to the seller's size as an approximation ("UK 8"), like converted prices.
// Empty when the seller already chose UK, for letter sizes, or when the size has no UK value.
export function ukApproxSize(size: SizeLike, format?: SizeFormat | null): string {
  if (!size || !format || format === "UK" || format === "LETTER") return "";
  // only when the seller's own value is shown; a title fallback has no format to compare against
  if (!size[format]) return "";
  return size.UK ? `UK ${size.UK}` : "";
}

// Plain-text form for places that can't render markup, e.g. "US 10 (≈ UK 8)".
export function formatSizeWithUk(size: SizeLike, format?: SizeFormat | null): string {
  const main = formatSize(size, format);
  const uk = ukApproxSize(size, format);
  return uk ? `${main} (≈ ${uk})` : main;
}
