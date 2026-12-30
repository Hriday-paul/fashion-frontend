"use server"
import { revalidatePath } from "next/cache";
import { serverQueryWithReauth } from "./ReAuthRequest";
import { isRedirectError } from "next/dist/client/components/redirect-error";

// FormData: `data` = JSON { orderId, itemIds, reason, description? }, `evidences` = image files
export const RequestReturn = async ({ payload }: { payload: FormData }) => {
    try {
        const res = await serverQueryWithReauth({ payload, endPoint: `/returns`, method: "POST" });
        revalidatePath(`/profile/purchase/orders`);
        revalidatePath(`/profile/purchase/returns`);
        return {
            success: res?.success !== undefined ? Boolean(res.success) : true,
            message: res?.message || "Return request submitted successfully",
            data: res?.data !== undefined ? res.data : (res ?? null),
        };
    } catch (error: any) {
        if (isRedirectError(error)) {
            throw error;
        }
        return {
            success: false,
            message: error?.message || "Failed to submit return request",
            data: null,
        };
    }
}
