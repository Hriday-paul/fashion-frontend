import { AlertCircle } from "lucide-react";
import OrderActions from "./OrderActions";

interface OrderUnavailableProps {
    orderCode: string;
    /** The request failed, so the order may still exist */
    loadFailed: boolean;
}

export default function OrderUnavailable({ orderCode, loadFailed }: OrderUnavailableProps) {
    return (
        <div className="border border-neutral-200 bg-white p-6 md:p-10 max-w-xl mx-auto text-center space-y-6">
            <div className="size-14 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-700 mx-auto">
                <AlertCircle className="size-7" />
            </div>
            <div className="space-y-2">
                <h1 className="text-lg font-bold text-neutral-900">
                    {loadFailed ? "We couldn't load your order" : "Order Not Found"}
                </h1>
                <p className="text-sm text-neutral-600">
                    {loadFailed
                        ? "Please refresh this page, or check the order in your order history."
                        : <>We couldn&apos;t find an order matching <span className="font-mono font-bold text-neutral-900 break-all">&quot;{orderCode}&quot;</span>.</>}
                </p>
            </div>
            <OrderActions />
        </div>
    );
}
