import React, { Suspense } from 'react'
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { getProductShippingRates } from '@/lib/services/Cartprods';
import { ICourierServiceRates } from '@/types';
import CourierServiceCards, { EmptyCourierServices } from '../../../cart/[cartGroupId]/_components/CourierServiceCards';
// import CourierServiceCards from './CourierServiceCards';



function ProductCourierServices({ productId }: { productId: string }) {
    const shipingsPromise = getProductShippingRates({ productId });
    return (
        <Card className=" hover:border hover:border-primary-color/50 duration-300 text-black h-fit rounded-none gap-3">
            <CardHeader className="mb-0">
                <CardTitle className="font-semibold text-lg">
                    Delivery Service
                </CardTitle>
                <p className="text-sm text-gray-600">Choose a shipping option for this item.</p>
            </CardHeader>

            <CardContent className="pt-0">

                <Suspense fallback={<div className="flex-center h-40 bg-white">
                    <span className="loaderDark !w-10"> </span>
                </div>}>
                    <ShippingServices shippingPromise={shipingsPromise} offerId={productId} />
                </Suspense>

            </CardContent>

        </Card>
    )
}


export default ProductCourierServices;

const ShippingServices = async ({ shippingPromise, offerId }: { shippingPromise: Promise<{ data?: { rates: ICourierServiceRates[] } | null }>; offerId: string }) => {

    const data = await shippingPromise;

    if (!data?.data?.rates) {
       return <EmptyCourierServices />
    }

    return (
        <div className="">
            <CourierServiceCards rates={data?.data?.rates} cartGroupId={offerId} />
        </div>
    )
}
