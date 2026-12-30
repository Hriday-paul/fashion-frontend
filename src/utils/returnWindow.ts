import moment from "moment";
import { IOrder, IOrderItem, OrderStatus } from "@/types";

export type ItemReturnStatus = {
    canReturn: boolean;
    label: string;
};

// one return per order: once any item has a return, the whole order is locked
export const hasReturnRequest = (order: IOrder) =>
    order?.items?.some((item) => Boolean(item?.returnItem)) ?? false;

// null = nothing to show (order not completed, item cancelled, or a return already exists)
export const getItemReturnStatus = (order: IOrder, item: IOrderItem): ItemReturnStatus | null => {
    if (order?.status !== OrderStatus.COMPLETED || item?.isCancelled || hasReturnRequest(order)) {
        return null;
    }

    const returnWindow = item?.product?.return_window;

    if (returnWindow === 0) {
        return { canReturn: false, label: "No returns accepted" };
    }

    if (!returnWindow || !order?.completedAt) {
        return { canReturn: false, label: "Return not available" };
    }

    const deadline = moment(order.completedAt).add(returnWindow, "days");

    return moment().isBefore(deadline)
        ? { canReturn: true, label: `Return available until ${deadline.format("MMM DD, YYYY, h:mm a")}` }
        : { canReturn: false, label: `Return window closed on ${deadline.format("MMM DD, YYYY")}` };
};
