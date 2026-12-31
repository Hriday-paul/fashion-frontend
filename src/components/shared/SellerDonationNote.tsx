import FormatCurrency from "@/components/shared/FormatCurrency";

/** Shown under the checkout total, because the seller pays it and the buyer doesn't */
const SellerDonationNote = ({ amount }: { amount: number }) => {
  if (!(amount > 0)) return null;

  return (
    <div className="bg-green-50 px-3 py-2.5">
      <div className="flex justify-between gap-x-3 text-green-800">
        <p className="font-medium">Seller&apos;s Donation:</p>
        <p className="font-semibold text-right"><FormatCurrency fixed estimate amount={amount} decimals={2} /></p>
      </div>
      <p className="text-sm text-gray-600">Paid by the seller to charity. Not added to your total.</p>
    </div>
  );
};

export default SellerDonationNote;
