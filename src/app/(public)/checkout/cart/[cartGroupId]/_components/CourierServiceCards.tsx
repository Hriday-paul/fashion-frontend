"use client"
import FormatCurrency from "@/components/shared/FormatCurrency";
import { SelectContent, SelectTrigger } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { addShipmentToCart } from "@/redux/features/cart.slice";
import { RootState } from "@/redux/store";
import { ICourierServiceRates } from "@/types";
import { getCourierDetails } from "@/utils/courierDetails";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Truck } from "lucide-react";
import Image from 'next/image';
import React from 'react'
import { useDispatch, useSelector } from "react-redux";

function CourierServiceCards({ rates, cartGroupId }: { rates: ICourierServiceRates[]; cartGroupId: string }) {

  const carts = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const selectedcartShipment = carts?.carts?.find((cart) => cart?.cartGroupId === cartGroupId)?.shipment;

  // handle empty state
  if (!rates || rates.length === 0) {
    return <EmptyCourierServices />
  }

  const sortedRates = [...rates].sort((a, b) => a.total_charge - b.total_charge);
  const selectedRate = rates.find((rate) => rate?.courier_service?.id === selectedcartShipment?.serviceId);

  const handleSelect = (serviceId: string) => {
    const rate = rates.find((item) => item?.courier_service?.id === serviceId);
    if (!rate) return;

    dispatch(addShipmentToCart({
      cartGroupId, shipment: {
        serviceId,
        shipment_charge_total: rate.total_charge,
      }
    }))
  }

  return (
    <SelectPrimitive.Root value={selectedRate?.courier_service?.id ?? ""} onValueChange={handleSelect}>
      <SelectTrigger
        aria-label="Delivery service"
        className="w-full data-[size=default]:h-auto min-h-12 gap-3 rounded-md border-gray-300 bg-white px-3 py-2.5 text-left text-base whitespace-normal shadow-none cursor-pointer focus-visible:ring-0 focus-visible:border-[#1b2a6b] data-[state=open]:border-[#1b2a6b] [&[data-state=open]>svg:last-child]:rotate-180"
      >
        {selectedRate ? <CourierRow rate={selectedRate} /> : <span className="flex items-center gap-3 text-gray-700">
          <Truck className="size-5 text-[#1b2a6b]" />
          Select a delivery service
        </span>}
      </SelectTrigger>

      <SelectContent className="w-(--radix-select-trigger-width) max-h-[min(28rem,var(--radix-select-content-available-height))] rounded-md border-gray-300">
        {sortedRates.map((rate) => (
          <SelectPrimitive.Item
            key={rate?.courier_service?.id}
            value={rate?.courier_service?.id}
            textValue={rate?.courier_service?.name}
            className="group mb-1 last:mb-0 flex w-full items-center gap-3 rounded-md border border-gray-200 bg-white px-3 py-2.5 cursor-pointer outline-none data-[highlighted]:bg-zinc-50 data-[state=checked]:border-[#1b2a6b] data-[state=checked]:bg-blue-50"
          >
            <SelectPrimitive.ItemText asChild>
              <CourierRow rate={rate} />
            </SelectPrimitive.ItemText>
            <span
              aria-hidden="true"
              className="flex size-5 shrink-0 items-center justify-center rounded-full border border-gray-400 group-data-[state=checked]:border-[#1b2a6b] group-data-[state=checked]:bg-[#1b2a6b]"
            >
              <span className="size-2 rounded-full bg-white" />
            </span>
          </SelectPrimitive.Item>
        ))}
      </SelectContent>
    </SelectPrimitive.Root>
  )
}

// logo, service, delivery time and price; used in the list and for the selected value
const CourierRow = ({ rate, ...props }: { rate: ICourierServiceRates } & React.ComponentProps<"span">) => {
  const { company, service, parcel } = getCourierDetails(rate?.courier_service);
  const { min_delivery_time: min, max_delivery_time: max } = rate;
  const days = min === max ? `${max} ${max === 1 ? "day" : "days"}` : `${min} - ${max} days`;

  const deliveryTime = (className: string) => (
    <span className={cn("items-center gap-1.5 whitespace-nowrap rounded bg-blue-50 px-2 py-1 text-xs font-medium text-[#1b2a6b]", className)}>
      <Truck className="size-4 text-[#1b2a6b]" />
      {days}
    </span>
  );

  return (
    <span {...props} className="flex min-w-0 flex-1 items-center gap-3 text-left">
      <span className="flex h-9 w-14 sm:w-20 shrink-0 items-center justify-center">
        {rate?.courier_service?.logo
          ? <Image src={rate.courier_service.logo} alt="" width={100} height={100} className="max-h-9 w-auto max-w-full object-contain" />
          : <Truck className="size-6 text-gray-500" />}
      </span>

      <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        <span className="text-sm font-bold text-primary-black">{company}</span>
        {service && <span className="text-xs text-gray-700">{service}</span>}
        {parcel && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700">{parcel}</span>}
        {deliveryTime("mt-1 inline-flex sm:hidden")}
      </span>

      {deliveryTime("hidden sm:inline-flex")}

      <span className="shrink-0 text-right text-base sm:text-lg font-bold text-primary-black sm:min-w-20">
        <FormatCurrency fixed estimate amount={rate?.total_charge} decimals={2} />
      </span>
    </span>
  )
}

export default CourierServiceCards;

export const EmptyCourierServices = () => {
  return <div
    className={`flex flex-col items-center px-5 py-8 text-center`}
  >
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-200">
      <Truck className="text-slate-800" size={28} strokeWidth={2} />
    </div>

    <p className="mt-4 text-lg font-semibold text-black">No courier services available</p>
    <p className="mt-1 max-w-sm text-sm leading-snug text-gray-600">
      We couldn’t find a courier that delivers to this address. Try a different address or check back later.
    </p>
  </div>
}