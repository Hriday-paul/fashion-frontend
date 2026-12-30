import { CircleCheck, CircleAlert, Clock } from "lucide-react";
import { IOrder, IShipmentEvent, OrderStatus, PaymentStatus } from "@/types";
import { OrderItemsList } from "@/app/(public)/order-tracking/_components/OrderItemsList";
import { BuyerPriceOverview } from "@/app/(public)/order-tracking/_components/BuyerPriceOverview";
import { ShipmentSteps } from "@/app/(public)/order-tracking/_components/ShipmentSteps";
import OrderActions from "./OrderActions";

interface OrderSuccessContainerProps {
    order: IOrder;
    events: IShipmentEvent[];
}

// The order exists before it is paid, so only a successful payment counts as placed
const getHeading = (order: IOrder) => {
    if (order.status === OrderStatus.CANCELLED) {
        return {
            Icon: CircleAlert,
            iconClass: "bg-red-50 text-red-600",
            title: "This order was cancelled",
            message: "You can find more details in your order history.",
        };
    }

    switch (order.payment?.status) {
        case PaymentStatus.SUCCESSED:
            return {
                Icon: CircleCheck,
                iconClass: "bg-green-50 text-green-600",
                title: "Order Placed Successfully!",
                message: `Thank you for your purchase! ${order.seller?.userName ? `@${order.seller.userName}` : "The seller"} will now prepare your order for shipment.`,
            };
        case PaymentStatus.REFUNDED:
            return {
                Icon: CircleAlert,
                iconClass: "bg-neutral-100 text-neutral-700",
                title: "This order was refunded",
                message: "You can find more details in your order history.",
            };
        case PaymentStatus.FAILED:
            return {
                Icon: CircleAlert,
                iconClass: "bg-red-50 text-red-600",
                title: "Payment was not completed",
                message: "Your payment didn't go through, so this order has not been placed.",
            };
        default:
            return {
                Icon: Clock,
                iconClass: "bg-amber-50 text-amber-600",
                title: "Payment not confirmed yet",
                message: "If you've just paid, refresh this page in a moment to see your confirmation.",
            };
    }
};

export default function OrderSuccessContainer({ order, events }: OrderSuccessContainerProps) {
    const { Icon, iconClass, title, message } = getHeading(order);

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="text-center space-y-4 py-4">
                <div className={`size-20 rounded-full flex items-center justify-center mx-auto ${iconClass}`}>
                    <Icon className="size-11" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-neutral-900">{title}</h1>
                    <p className="text-sm md:text-base text-neutral-600 max-w-xl mx-auto">{message}</p>
                </div>
                <p className="text-sm text-neutral-600">
                    Order number: <span className="font-semibold text-neutral-900">{order.orderNumber}</span>
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <OrderItemsList items={order.items || []} />
                <BuyerPriceOverview order={order} />
            </div>

            <ShipmentSteps order={order} events={events} />

            <OrderActions />
        </div>
    );
}
