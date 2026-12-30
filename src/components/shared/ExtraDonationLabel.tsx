"use client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Info } from "lucide-react";

interface ExtraDonationLabelProps {
  /** The buyer picks the charities on this page (single product checkout) */
  canChooseCharities?: boolean;
}

/** "Extra Charity Donation" label with an info icon, for the checkout summaries */
const ExtraDonationLabel = ({ canChooseCharities = false }: ExtraDonationLabelProps) => (
  <div className="text-gray-700 flex flex-row gap-x-1 items-center">
    Extra Charity Donation
    <Popover>
      <PopoverTrigger
        aria-label="About extra charity donation"
        className="cursor-pointer rounded-full text-black focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Info size={18} aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent side="top" className="w-80 max-w-[calc(100vw-2rem)]">
        <p className="text-sm">
          {canChooseCharities
            ? "Your extra donation will be shared equally between the charities you select."
            : "Your extra donation will go to the charity already selected for this item. If multiple charities are selected, your donation will be distributed according to the existing donation split."}
        </p>
      </PopoverContent>
    </Popover> :
  </div>
);

export default ExtraDonationLabel;
