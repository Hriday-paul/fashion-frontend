"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { TriangleAlert, Undo2 } from "lucide-react";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { RequestReturn } from "@/lib/Actions/Return.action";
import { IOrder, IOrderItem, ReturnReason } from "@/types";
import ReturnEvidenceInput from "./ReturnEvidenceInput";

const RETURN_REASONS: { value: ReturnReason; label: string }[] = [
    { value: ReturnReason.NOT_AS_DESCRIBED, label: "Not as described" },
    { value: ReturnReason.DAMAGED_ON_ARRIVAL, label: "Damaged on arrival" },
    { value: ReturnReason.WRONG_SIZE, label: "Wrong size" },
    { value: ReturnReason.WRONG_ITEM, label: "Wrong item received" },
    { value: ReturnReason.CHANGED_MIND, label: "Changed my mind" },
    { value: ReturnReason.OTHER, label: "Other" },
];

const formSchema = z
    .object({
        reason: z.string().min(1, { message: "Reason is required" }),
        description: z.string().trim().max(1000, { message: "Maximum 1000 characters" }),
    })
    .refine((data) => data.reason !== ReturnReason.OTHER || data.description.length >= 5, {
        path: ["description"],
        message: "Please explain your reason",
    });

type ReturnFormValues = z.infer<typeof formSchema>;

type Props = {
    order: IOrder;
    items: IOrderItem[]; // the selected items
    onSuccess: () => void;
};

function ReturnRequestDialog({ order, items, onSuccess }: Props) {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState<"form" | "confirm">("form");
    const [evidences, setEvidences] = useState<File[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<ReturnFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: { reason: "", description: "" },
    });

    const itemsLabel = `${items.length} item${items.length > 1 ? "s" : ""}`;

    const handleOpenChange = (value: boolean) => {
        if (isSubmitting) return;
        setOpen(value);
        if (value) setStep("form");
    };

    const submitRequest = async ({ reason, description }: ReturnFormValues) => {
        setIsSubmitting(true);
        try {
            const payload = new FormData();
            payload.append("data", JSON.stringify({
                orderId: order.id,
                itemIds: items.map((item) => item.id),
                reason,
                ...(description ? { description } : {}),
            }));
            evidences.forEach((file) => payload.append("evidences", file));

            const res = await RequestReturn({ payload });
            if (!res.success) throw new Error(res.message);

            toast.success(res.message);
            setOpen(false);
            onSuccess();
        } catch (error: any) {
            if (isRedirectError(error)) throw error;
            toast.error(error?.message || "Failed to submit return request. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={handleOpenChange}>
            <AlertDialogTrigger asChild>
                <Button size="sm" className="rounded-none cursor-pointer">
                    <Undo2 className="size-4 mr-1" />
                    Request Return ({items.length})
                </Button>
            </AlertDialogTrigger>

            <AlertDialogContent className="rounded-none max-h-[90dvh] overflow-y-auto">
                {step === "form" ? (
                    <>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Request a Return</AlertDialogTitle>
                            <AlertDialogDescription>
                                Tell the seller why you want to return {itemsLabel} from order {order.orderNumber}.
                            </AlertDialogDescription>
                        </AlertDialogHeader>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(() => setStep("confirm"))} className="space-y-4 min-w-0">
                                <FormField
                                    control={form.control}
                                    name="reason"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Reason</FormLabel>
                                            <Select value={field.value} onValueChange={field.onChange}>
                                                <FormControl>
                                                    <SelectTrigger className="w-full rounded shadow-none cursor-pointer">
                                                        <SelectValue placeholder="Select a reason" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="rounded-none">
                                                    {RETURN_REASONS.map(({ value, label }) => (
                                                        <SelectItem key={value} value={value} className="cursor-pointer">
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Additional details</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Describe the problem with the item"
                                                    className="bg-white border-[#e1e1e1] rounded shadow-none focus-visible:ring-0 focus-visible:border-primary-black"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <ReturnEvidenceInput files={evidences} onChange={setEvidences} />

                                <AlertDialogFooter>
                                    <AlertDialogCancel className="cursor-pointer rounded-none">Close</AlertDialogCancel>
                                    <Button type="submit" className="cursor-pointer rounded-none">Continue</Button>
                                </AlertDialogFooter>
                            </form>
                        </Form>
                    </>
                ) : (
                    <>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                You are requesting a return for {itemsLabel}:
                            </AlertDialogDescription>
                        </AlertDialogHeader>

                        <ul className="list-disc pl-5 text-sm text-gray-800 space-y-1">
                            {items.map((item) => <li key={item.id}>{item.product?.title}</li>)}
                        </ul>

                        <div className="flex items-start gap-2 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                            <TriangleAlert className="size-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
                            <p>
                                You can request a return only once per order. After you submit, you can&apos;t
                                add more items or send another return request for this order. Make sure you have
                                selected every item you want to return.
                            </p>
                        </div>

                        <AlertDialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                className="cursor-pointer rounded-none"
                                disabled={isSubmitting}
                                onClick={() => setStep("form")}
                            >
                                Back
                            </Button>
                            <Button
                                type="button"
                                className="cursor-pointer rounded-none"
                                disabled={isSubmitting}
                                onClick={form.handleSubmit(submitRequest)}
                            >
                                {isSubmitting ? <span className="loader" /> : "Yes, Request Return"}
                            </Button>
                        </AlertDialogFooter>
                    </>
                )}
            </AlertDialogContent>
        </AlertDialog>
    );
}

export default ReturnRequestDialog;
