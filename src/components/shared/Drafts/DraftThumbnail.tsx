import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

function DraftThumbnail({ src, title, className }: { src: string | null; title: string; className?: string }) {
  return (
    <div className={cn("shrink-0 rounded bg-gray-100 overflow-hidden flex items-center justify-center", className)}>
      {src ? (
        <Image src={src} alt={title} width={160} height={160} unoptimized className="h-full w-full object-cover" />
      ) : (
        <ImageIcon className="size-5 text-gray-400" aria-hidden="true" />
      )}
    </div>
  );
}

export default DraftThumbnail;
