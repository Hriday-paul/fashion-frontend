"use client";

import React from "react";
import { Gift, HeartHandshake, Package, Shirt } from "lucide-react";
import { useCurrency } from "@/hooks/useCurrency";
import { cn } from "@/lib/utils";
import { useGetCharityRaisedStatsQuery } from "@/redux/api/donation.api";

export type TabType = "sell" | "direct" | "extra" | "cloth";

interface DonationRaisedStatsProps {
  userName: string;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  showCloth?: boolean;
}

export default function DonationRaisedStats({
  userName,
  activeTab,
  onTabChange,
  showCloth = false,
}: DonationRaisedStatsProps) {
  const { formatGbp: format } = useCurrency();
  const { data: statsResponse, isLoading } = useGetCharityRaisedStatsQuery(
    userName,
    { skip: !userName }
  );
  const stats = statsResponse?.data;

  const items: {
    id: TabType;
    label: string;
    icon: React.ReactNode;
    amount?: number;
    isCount?: boolean; // number of donations, not money
  }[] = [
    {
      id: "sell",
      label: "Sell Raised",
      icon: <Package className="size-3.5 sm:size-4" />,
      amount: stats?.sellDonationRaised,
    },
    {
      id: "direct",
      label: "Direct Raised",
      icon: <HeartHandshake className="size-3.5 sm:size-4" />,
      amount: stats?.directDonationraised,
    },
    {
      id: "extra",
      label: "Extra Raised",
      icon: <Gift className="size-3.5 sm:size-4" />,
      amount: stats?.extraDonationRaised,
    },
    ...(showCloth
      ? [
        {
          id: "cloth" as const,
          label: "Cloth Donations",
          icon: <Shirt className="size-3.5 sm:size-4" />,
          amount: stats?.clothDonationRaised,
          isCount: true,
        },
      ]
      : []),
  ];

  return (
    <div
      className={cn(
        "grid gap-px border-b border-gray-200 bg-gray-200 shrink-0",
        showCloth ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"
      )}
    >
      {items.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange(item.id)}
            className={cn(
              "relative px-3 py-3 text-center transition-all cursor-pointer group flex flex-col items-center justify-center gap-0.5 border-none outline-none focus:outline-none",
              isActive
                ? "bg-white text-gray-950 font-semibold shadow-2xs"
                : "bg-zinc-50 text-gray-600 hover:bg-zinc-100 hover:text-gray-900"
            )}
          >
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground group-hover:text-gray-800">
              {item.icon}
              <span className="font-medium text-[11px] sm:text-xs truncate">
                {item.label}
              </span>
            </div>

            <span className="text-sm sm:text-base font-bold tabular-nums text-gray-900 mt-0.5">
              {isLoading && item.amount === undefined
                ? "..."
                : item.isCount
                  ? item.amount ?? 0
                  : format(item.amount ?? 0, { decimals: 1 })}
            </span>

            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />
            )}
          </button>
        );
      })}
    </div>
  );
}
