"use client";

import FormatCurrency from "@/components/shared/FormatCurrency";
import GbpInput from "@/components/shared/GbpInput";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { setExtraDonationToCart } from "@/redux/features/cart.slice";
import { RootState } from "@/redux/store";
import { ICharity } from "@/types";
import { defaultImg } from "@/utils/defaultImg";
import { userRoleMapper } from "@/utils/userRoleMapper";
import { Heart } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const PRESET_AMOUNTS = [0, 1, 2, 5];

interface ExtraDonationCardProps {
    productId: string;
    charities: ICharity[];
}

export default function ExtraDonationCard({ productId, charities }: ExtraDonationCardProps) {
    const dispatch = useDispatch();
    const extraDonation = useSelector((state: RootState) =>
        state.cart.carts.find((cart) => cart.cartGroupId === productId)?.extraDonation
    );

    const amount = extraDonation?.amount ?? 0;
    // All charities are selected until the buyer changes the selection
    const selected = extraDonation?.charities ?? charities.map((item) => item.charityId);
    const perCharity = selected.length > 0 ? amount / selected.length : 0;

    const [isOther, setIsOther] = useState(!PRESET_AMOUNTS.includes(amount));
    // Raw text, so values such as "0.50" can be typed
    const [customAmount, setCustomAmount] = useState(isOther ? String(amount) : "");

    const update = (next: { amount?: number; charities?: string[] }) =>
        dispatch(setExtraDonationToCart({
            cartGroupId: productId,
            extraDonation: { amount, charities: selected, ...next },
        }));

    const handlePreset = (value: number) => {
        setIsOther(false);
        setCustomAmount("");
        update({ amount: value });
    };

    const handleOther = () => {
        if (isOther) return;
        setIsOther(true);
        update({ amount: 0 });
    };

    const handleCustomAmount = (value: string) => {
        setCustomAmount(value);
        const parsed = Math.round(parseFloat(value) * 100) / 100;
        update({ amount: parsed > 0 ? parsed : 0 });
    };

    const handleCharity = (charityId: string, checked: boolean) =>
        update({
            charities: checked
                ? [...selected, charityId]
                : selected.filter((id) => id !== charityId),
        });

    const amountButtonClass = (active: boolean) => cn(
        "h-11 px-5 text-base font-medium cursor-pointer",
        active && "border-2 border-primary-black bg-primary-black/10 text-primary-black"
    );

    return (
        <Card className="text-black h-fit rounded-none gap-3">
            <CardHeader>
                <CardTitle className="font-semibold text-lg flex flex-row items-center gap-2">
                    <Heart className="fill-green-700 text-green-700" />
                    Add an extra donation (Optional)
                </CardTitle>
                <CardDescription className="text-gray-600 text-base">
                    Your donation is shared equally between the charities you select.
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="flex flex-row flex-wrap gap-2">
                    {PRESET_AMOUNTS.map((value) => (
                        <Button
                            key={value}
                            type="button"
                            variant="outline"
                            aria-pressed={!isOther && amount === value}
                            className={amountButtonClass(!isOther && amount === value)}
                            onClick={() => handlePreset(value)}
                        >
                            £{value}
                        </Button>
                    ))}
                    <Button
                        type="button"
                        variant="outline"
                        aria-pressed={isOther}
                        className={amountButtonClass(isOther)}
                        onClick={handleOther}
                    >
                        Other
                    </Button>
                </div>

                {isOther && (
                    <GbpInput
                        step="0.01"
                        autoFocus
                        aria-label="Extra donation amount in GBP"
                        placeholder="Enter your amount in GBP"
                        value={customAmount}
                        onChange={(e) => handleCustomAmount(e.target.value)}
                    />
                )}

                {amount > 0 && (
                    <div className="space-y-2">
                        <p className="text-base font-medium text-gray-900">Choose charities</p>

                        <div className="space-y-2 max-h-80 overflow-y-auto">
                            {charities.map(({ charityId, charity }) => {
                                const isSelected = selected.includes(charityId);
                                const name = charity?.userName || `${charity?.fname ?? ""} ${charity?.lname ?? ""}`.trim();

                                return (
                                    <label
                                        key={charityId}
                                        className={cn(
                                            "flex items-center gap-3 border px-3 py-2 cursor-pointer",
                                            isSelected ? "border-primary-black" : "border-gray-200"
                                        )}
                                    >
                                        <Checkbox
                                            checked={isSelected}
                                            aria-label={name}
                                            onCheckedChange={(checked) => handleCharity(charityId, checked === true)}
                                        />
                                        <Image
                                            src={charity?.charityThumbnail?.url || "/not-found.png"}
                                            alt=""
                                            width={160}
                                            height={96}
                                            placeholder="blur"
                                            blurDataURL={defaultImg.placeholderImg}
                                            className="object-cover w-16 h-10 rounded shrink-0"
                                        />
                                        <span className="min-w-0 flex-1">
                                            <span className="block font-medium text-gray-900 truncate">{name}</span>
                                            <span className="block text-sm text-gray-500">{userRoleMapper(charity?.auth?.role)?.label}</span>
                                        </span>
                                        {isSelected && (
                                            <span className="shrink-0 font-semibold">
                                                <FormatCurrency fixed amount={perCharity} />
                                            </span>
                                        )}
                                    </label>
                                );
                            })}
                        </div>

                        {selected.length === 0 && (
                            <p role="alert" className="text-sm text-red-600">
                                Select at least one charity, or choose £0 to continue without a donation.
                            </p>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
