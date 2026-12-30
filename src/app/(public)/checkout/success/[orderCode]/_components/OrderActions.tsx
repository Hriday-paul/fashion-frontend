import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OrderActions() {
    return (
        <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Button asChild variant="outline" className="h-12 px-8 rounded-none border-neutral-900">
                <Link href="/profile/purchase/orders">View Orders</Link>
            </Button>
            <Button asChild className="h-12 px-8 rounded-none">
                <Link href="/shop">Continue Shopping</Link>
            </Button>
        </div>
    );
}
