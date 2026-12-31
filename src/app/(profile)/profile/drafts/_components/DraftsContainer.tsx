"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, FileText, Shirt, Users, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDrafts } from "@/hooks/useDrafts";
import { DraftType } from "@/redux/features/draft.slice";
import DraftCard from "./DraftCard";

const TABS: { key: DraftType; label: string; icon: LucideIcon; path: string; emptyText: string; startText: string }[] = [
  {
    key: "SELL",
    label: "Sell an Item Drafts",
    icon: Shirt,
    path: "/sell",
    emptyText: "Listings you save as drafts will show here.",
    startText: "List an item",
  },
  {
    key: "ASSISTED",
    label: "Assisted Seller Drafts",
    icon: Users,
    path: "/assisted-seller",
    emptyText: "Assisted seller requests you save as drafts will show here.",
    startText: "Start a request",
  },
];

function DraftsContainer({ defaultTab }: { defaultTab: DraftType }) {
  const [activeTab, setActiveTab] = useState<DraftType>(defaultTab);
  const sell = useDrafts("SELL");
  const assisted = useDrafts("ASSISTED");

  const byType = { SELL: sell, ASSISTED: assisted };
  const { drafts, remove } = byType[activeTab];
  const tab = TABS.find((item) => item.key === activeTab) ?? TABS[0];

  const handleDelete = (draftId: string) => {
    remove(draftId);
    toast.success("Draft deleted");
  };

  return (
    <div className="px-3 lg:px-0 pb-8">
      <div className="flex items-center gap-3 md:pt-3 lg:pt-5">
        
        <h2 className="text-xl lg:text-2xl font-semibold text-foreground">Your Drafts</h2>
      </div>
      <p className="mt-2 text-sm text-gray-600">Drafts are saved on this device only.</p>

      <div className="mt-5 mb-6 flex gap-6 overflow-x-auto border-b border-gray-200">
        {TABS.map(({ key, label, icon: Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-2 pb-3 text-sm sm:text-base cursor-pointer transition-colors ${
                isActive
                  ? "border-black font-medium text-black"
                  : "border-transparent text-gray-500 hover:text-black"
              }`}
            >
              <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
              {label} ({byType[key].drafts.length})
            </button>
          );
        })}
      </div>

      {drafts.length > 0 ? (
        <ul className="rounded border border-gray-200 divide-y divide-gray-200">
          {drafts.map((draft) => (
            <DraftCard key={draft.id} draft={draft} path={tab.path} onDelete={handleDelete} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center rounded border border-gray-200 px-4 py-12 text-center">
          <FileText className="size-8 text-gray-400" strokeWidth={1.5} aria-hidden="true" />
          <p className="mt-3 font-medium text-gray-900">No drafts yet</p>
          <p className="mt-1 text-sm text-gray-500">{tab.emptyText}</p>
          <Button asChild variant="outline" className="mt-4 rounded border-primary-black">
            <Link href={tab.path}>{tab.startText}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

export default DraftsContainer;
