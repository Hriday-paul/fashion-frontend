"use client"
import Link from "next/link";
import SizeLabel from "@/components/shared/SizeLabel";
import ActionButtons from "../ActionButtons";
import SellerDetails from "../SellerDetails";
import { CheckIcon } from "@/icons";
import ProductDetailsHeader from "./ProductDetailsHeader";
import ReturnsBadge from "./ReturnsBadge";
import DisplayLargeDescriptionText from "@/components/shared/DisplayLargeDescriptionText";
import { IProduct, ISizeGroupItem, IUser, UserRole } from "@/types";
import Sizechart from "../dialog/Sizechart";
import { Eye } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

export type IUserWithExtra = IUser & {
  _count: {
    products: number;
  },
  bundleDiscount: {
    tiers: {
      itemCount: number;
      discountPercent: number;
    }[]
  } | null;
};

export type IProductWithUser = Omit<IProduct, "user"> & {
  user: IUserWithExtra;
  _count: {
    cartItems: number;
    favourites: number;
  },
  sizechart: Pick<ISizeGroupItem, "groupName" | "isLetter" | "sizes"> | null,
  isMyProduct: boolean
};

const ProductDetails = ({ product }: { product: IProductWithUser }) => {

  const user = useSelector((state: RootState) => state?.auth?.user)

  const isStockOut = product?.stock === 0;

  const isDeleted = product?.isDeleted;


  const allowAction = user?.auth?.role ? (user?.auth?.role == UserRole.CHARITY_SHOP || user?.auth?.role == UserRole.CHARITABLE_ORGANIZATION || user?.auth?.role == UserRole.ECO_FRIENDLY_STORE) : false;

  return (
    <div className="space-y-2 lg:space-y-3">
      {/* --------- product header ---------- */}
      <div >
        <ProductDetailsHeader product={product} isMyProduct={product?.isMyProduct} />
      </div>

      {/* --------- product details data ---------- */}
      <div className="space-y-3">

        <div>
          <DisplayLargeDescriptionText data={product?.description} />

          <p className="flex flex-wrap gap-2 items-center ">
            {product?.tags?.map((tag, index) => (
              <Link href={`/shop?search=${tag}`} key={index} className="text-black font-semibold hover:underline duration-150 text-lg">
                #{tag}{" "}
              </Link>
            ))}
          </p>

        </div>

        {product?.donation_percent > 0 && <div className="flex md:gap-x-8 gap-x-4 items-center">
          <h2 className="w-30">Donation:</h2>
          <p className="text-green-600">{product?.donation_percent}%</p>
        </div>}
        {/* <div className="flex md:gap-x-8 gap-x-4 items-center">
          <h2 className="w-[120px]">Item Number:</h2>
          <p>{productDetails?.item_Number}</p>
        </div> */}
        <div className="flex md:gap-x-8 gap-x-4 items-center">
          <h2 className="w-30">Category :</h2>
          <p>
            <Link href={`/shop?category=${product?.category?.id}`} className="underline duration-150 font-medium text-black underline-offset-1">{product?.category?.name}</Link>
          </p>
        </div>

        <div className="flex md:gap-x-8 gap-x-4 items-center">
          <h2 className="w-30">Condition:</h2>
          <p>{product?.condition}</p>
        </div>
        <div className="flex md:gap-x-8 gap-x-4 items-center">
          <h2 className="w-30">Materials: </h2>
          <p>{product?.materials?.map((material) => material?.material?.name).join(", ")}</p>
        </div>
        <div className="flex md:gap-x-8 gap-x-4 items-center">
          <h2 className="w-30">Brands: </h2>
          <Link href={`/shop?brand=${product?.brand?.id}`} className="hover:underline">{product?.brand?.name}</Link>
        </div>
        {/* available sizes */}
        <div className="flex flex-row items-center justify-between gap-x-2 w-full">
          <div className="flex md:gap-x-8 gap-x-4 items-center">
            <h2 className="w-30">Available Size: </h2>
            <Link href={`/shop?size=${product?.size?.id}`} className="hover:underline"><SizeLabel size={product?.size} format={product?.SizeFormat} /></Link>
          </div>
          {/* a custom size belongs to no group, so there is no chart to show */}
          {product?.sizechart ? <Sizechart group={product.sizechart} selectedSizeId={product?.size?.id} /> : null}
        </div>
        <div className="flex md:gap-x-8 gap-x-4 items-center">
          <h2 className="w-[120px]">Colour: </h2>
          <p>{product?.color}</p>
        </div>
        {/* <div className="flex  md:gap-x-8 gap-x-4 ">
          <h2 className="w-[120px] flex-shrink-0">Care Instruction: </h2>
          <p>{productDetails?.care_Instruction}</p>
        </div> */}
        {/* =============== Shipping & Delivery =============== */}
        {/* <div className="flex md:gap-x-8 gap-x-4 items-center">
          <h2 className="w-[120px] flex-shrink-0 ">Shipping & Delivery:</h2>
          <p>UK Standard Shipping (3–5 working days)</p>
        </div> */}
        {/* =============== Returns Policy =============== */}
        {product?.return_window != null && <div className="flex md:gap-x-8 gap-x-4 items-center">
          <h2 className="w-30 shrink-0">Returns:</h2>
          <ReturnsBadge returnWindow={product.return_window} />
        </div>}
        {/* ======== alert section ============= */}
        <div className="flex gap-x-2 bg-primary-green/10 px-2 py-1 w-fit rounded">
          <CheckIcon />
          <p className="text-primary-green">
            Your purchase is protected with secure payment processing.
          </p>
        </div>
      </div>

      {/* ======================= all actions buttons ================ */}
      {isStockOut ? <div className="py-3 max-w-lg bg-yellow-700 2xl:w-2/3">
        <p className="text-center text-white">Item Sold Out</p>
      </div> : isDeleted ? <div className="py-3 max-w-lg bg-yellow-700 2xl:w-2/3">
        <p className="text-center text-white">Item not available</p>
      </div> : (product?.isMyProduct || allowAction) ? <div className="">
        <div className="flex flex-row gap-x-1 items-center justify-center bg-zinc-200 rounded-md py-1.5 max-w-lg">
          <Eye size={20} />
          <p className="text-base font-medium">View Only</p>
        </div>
        <p className="text-sm text-gray-800 mt-1">Charaties/Charaty Shops, Eco-Friendly Stores & you can just view this listing but cannot make purchases.</p>
      </div> : <ActionButtons product={product}></ActionButtons>}

      {/* ========================= seller details ========================= */}
      <SellerDetails user={product?.user} isMyProfile={product?.isMyProduct || allowAction} prodId={product?.id}></SellerDetails>
    </div>
  );
};

export default ProductDetails;
