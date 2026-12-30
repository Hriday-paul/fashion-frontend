import React from "react";
import Container from "@/components/shared/Container";
import { GetOrderDetailsByCode } from "@/lib/services/Orders";
import OrderSuccessContainer from "./_components/OrderSuccessContainer";
import OrderUnavailable from "./_components/OrderUnavailable";

export const metadata = {
    title: "Order Confirmation | FASHI-ON",
    description: "Your order details, payment summary and delivery progress.",
};

async function OrderSuccessPage({ params }: { params: Promise<{ orderCode: string }> }) {
    const orderCode = (await params).orderCode;

    const res = await GetOrderDetailsByCode({ orderCode });
    const order = res?.data?.order;

    return (
        <Container className="pt-6 pb-20">
            {order ? (
                <OrderSuccessContainer order={order} events={res?.data?.events || []} />
            ) : (
                <OrderUnavailable orderCode={orderCode} loadFailed={!res?.success} />
            )}
        </Container>
    );
}

export default OrderSuccessPage;
