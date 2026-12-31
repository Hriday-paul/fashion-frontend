import { IProduct } from "@/types";

type DonationProduct = Pick<IProduct, "finalPrice" | "donation_percent" | "assistentSellId">;

// Same as the backend: taken from assisted sells before the donation is worked out
const ASSISTED_SELL_COMMISSION = 0.3;

/**
 * How much the seller donates from this sale. It comes out of the seller's
 * earnings, so it must never be added to what the buyer pays.
 * @param paidForItems what the buyer pays for the items, after a bundle discount or offer
 */
export const getSellerDonation = (products: DonationProduct[], paidForItems: number): number => {
  const listedTotal = products.reduce((sum, product) => sum + (product?.finalPrice || 0), 0);
  if (listedTotal <= 0) return 0;

  // A discount or offer lowers every item by the same ratio
  const ratio = paidForItems / listedTotal;

  return products.reduce((sum, product) => {
    const paid = (product?.finalPrice || 0) * ratio;
    const sellerShare = product?.assistentSellId ? paid * (1 - ASSISTED_SELL_COMMISSION) : paid;
    return sum + sellerShare * ((product?.donation_percent || 0) / 100);
  }, 0);
};
