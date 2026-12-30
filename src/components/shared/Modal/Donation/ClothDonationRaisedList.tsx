"use client";

import React, { useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import moment from "moment";
import { Calendar, Package, Shirt, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import useLazyLoad from "@/hooks/useLazyLoad";
import {
  IClothDonation,
  useLazyGetClothDonationRaisedQuery,
} from "@/redux/api/donation.api";
import { defaultImg } from "@/utils/defaultImg";

interface ClothDonationRaisedListProps {
  userName: string;
  onItemClick: () => void;
}

const getItemsLabel = ({ itemsCount, donationType }: IClothDonation) => {
  if (donationType === "SINGLE") return "1 item";
  return itemsCount ? `${itemsCount} items` : "Multiple items";
};

export default function ClothDonationRaisedList({
  userName,
  onItemClick,
}: ClothDonationRaisedListProps) {
  const [loadData] = useLazyGetClothDonationRaisedQuery();
  const triggerRef = useRef<HTMLDivElement | null>(null);

  const loadNextPage = useCallback(
    async (page: number) => {
      try {
        // only completed donations, so the list matches the count on the tab
        const res = await loadData({
          userName,
          page,
          limit: 10,
          status: "COMPLETED",
        }).unwrap();
        const data = res?.data?.data || [];
        const meta = res?.data?.meta;
        const hasMore = meta ? meta.page < meta.totalPage : data.length >= 10;
        return { data, hasMore };
      } catch (err) {
        return { data: [], hasMore: false };
      }
    },
    [loadData, userName]
  );

  const { data, loading, hasMore } = useLazyLoad<IClothDonation>({
    triggerRef,
    onGrabData: loadNextPage,
    options: {},
  });

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-2 flex flex-col">
      <div className="divide-y divide-gray-100">
        {data.map((item) => {
          const donor = item?.donor;
          const donorLink = donor?.userName ? `/member/${donor.userName}` : "#";
          const photo = item?.photos?.[0]?.url;

          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 py-3.5 hover:bg-zinc-50/70 px-2 rounded-none transition-colors"
            >
              {/* Left: Donor Avatar & Info */}
              <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                <Link href={donorLink} onClick={onItemClick} className="shrink-0">
                  <Avatar className="size-10 sm:size-11 border border-gray-200 hover:ring-2 hover:ring-primary/40 transition-all">
                    <AvatarImage
                      src={donor?.picture?.url || defaultImg?.empty_user}
                      alt={donor?.userName || "Donor"}
                      className="object-cover"
                    />
                    <AvatarFallback className="uppercase font-semibold text-sm">
                      {donor?.userName?.charAt(0) || "?"}
                    </AvatarFallback>
                  </Avatar>
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    href={donorLink}
                    onClick={onItemClick}
                    className="block text-sm sm:text-base font-semibold text-gray-900 hover:underline truncate"
                  >
                    @{donor?.userName}
                  </Link>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-gray-600">
                    <span className="inline-flex items-center gap-1 font-medium text-gray-900">
                      <Package className="size-3.5 text-muted-foreground" />
                      {getItemsLabel(item)}
                    </span>
                    {item?.condition && (
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="size-3.5 text-muted-foreground" />
                        {item.condition}
                      </span>
                    )}
                  </div>

                  {item?.itemTypes?.length > 0 && (
                    <p className="text-xs text-gray-600 line-clamp-1">
                      {item.itemTypes.join(", ")}
                    </p>
                  )}

                  {item?.createdAt && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="size-3" />
                      <span>
                        {moment(item.createdAt).format("MMM DD, YYYY")} (
                        {moment(item.createdAt).fromNow()})
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Donated clothes photo */}
              {photo && (
                <div className="relative size-14 sm:size-16 shrink-0 overflow-hidden border border-gray-200 bg-zinc-100">
                  <Image
                    src={photo}
                    alt="Donated clothes"
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                  {item.photos.length > 1 && (
                    <span className="absolute bottom-0 right-0 bg-black/75 px-1 text-[10px] font-medium text-white">
                      +{item.photos.length - 1}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {hasMore && <div ref={triggerRef} className="h-6 w-full" />}

      {loading && (
        <div className="flex justify-center py-6 my-auto">
          <span className="loaderDark !w-8" />
        </div>
      )}

      {!loading && data.length === 0 && (
        <div className="py-12 my-auto text-center">
          <Shirt
            className="size-10 text-gray-400 mx-auto mb-2"
            strokeWidth={1.5}
          />
          <p className="text-sm font-semibold text-gray-800">
            No cloth donations yet
          </p>
          <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
            Completed clothing donations sent by supporters to this charity shop
            will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
