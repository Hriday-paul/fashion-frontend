import type { SizeFormat } from "@/types";
import { formatSize, ukApproxSize } from "@/lib/formatSize";

type SizeLike = Parameters<typeof formatSize>[0];

interface SizeLabelProps {
  size: SizeLike;
  format?: SizeFormat | null;
  /** Classes for the small "≈ UK 8" part (default: small muted text) */
  approxClassName?: string;
  className?: string;
}

/**
 * A product's size in the seller's format ("US 10"), followed by a small "≈ UK 8"
 * when the seller chose another format and the size has a UK value — like converted prices.
 */
export default function SizeLabel({
  size,
  format,
  approxClassName = "text-xs font-normal text-muted-foreground",
  className,
}: SizeLabelProps) {
  const main = formatSize(size, format);
  if (!main) return null;
  const uk = ukApproxSize(size, format);

  return (
    <span className={className}>
      {main}
      {uk && <span className={`ml-1 whitespace-nowrap ${approxClassName}`}>≈ {uk}</span>}
    </span>
  );
}
