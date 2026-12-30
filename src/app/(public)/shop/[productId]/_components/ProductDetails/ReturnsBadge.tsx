"use client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Info } from "lucide-react";

const ReturnsBadge = ({ returnWindow }: { returnWindow: number }) => {
  const isAccepted = returnWindow > 0;

  const title = isAccepted
    ? `Returns accepted – ${returnWindow} days`
    : "No returns accepted";

  const message = isAccepted
    ? `This seller accepts returns within ${returnWindow} days of delivery. Items must be returned in the same condition as received. Return shipping costs may apply.`
    : "This seller does not accept returns for a change of mind. However, you remain protected if your item is damaged, counterfeit, not received or significantly not as described, subject to our Buyer Protection Policy.";

  return (
    <Popover>
      <PopoverTrigger className="flex items-center gap-x-1.5 text-left cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2">
        {title}
        <Info size={16} className="shrink-0" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)]">
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      </PopoverContent>
    </Popover>
  );
};

export default ReturnsBadge;
