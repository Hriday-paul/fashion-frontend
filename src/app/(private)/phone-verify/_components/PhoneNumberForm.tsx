"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { isValidPhoneNumber } from "react-phone-number-input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import Alert from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { cn } from "@/lib/utils";

const phoneSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .refine((value) => !value || isValidPhoneNumber(value), {
      message: "Please enter a valid phone number",
    }),
});

interface PhoneNumberFormProps {
  defaultPhone: string;
  isSending: boolean;
  errorMessage: string;
  onSubmit: (phone: string) => Promise<void>;
}

const PhoneNumberForm = ({ defaultPhone, isSending, errorMessage, onSubmit }: PhoneNumberFormProps) => {
  const form = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phoneNumber: defaultPhone },
  });

  return (
    <>
      <div className="my-5 lg:my-8 space-y-2">
        <h3 className="text-2xl md:text-3xl font-bold text-center">Verify Your Phone Number</h3>
        <p className="text-secondary-gray text-center">
          We will send a 6-digit verification code to this number.
        </p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(({ phoneNumber }) => onSubmit(phoneNumber))}
          className="md:space-y-6 space-y-4"
        >
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number</FormLabel>
                <div className="flex items-center gap-2 rounded border border-[#e1e1e1] bg-white focus-within:border-neutral-900 transition-colors py-1">
                  <FormControl>
                    <PhoneInput
                      // @ts-ignore
                      value={field.value}
                      onChange={field.onChange}
                      international
                      defaultCountry="US"
                      className={cn(
                        "flex-1",
                        // strip inner borders/backgrounds so it looks like one field
                        "[&_button]:!border-0 [&_button]:!bg-transparent [&_button]:!shadow-none [&_button]:!rounded-none",
                        "[&_input]:!border-0 [&_input]:!bg-transparent [&_input]:!shadow-none [&_input]:!rounded-none"
                      )}
                    />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <Alert type="error" message={errorMessage} show={Boolean(errorMessage)} />

          <Button
            disabled={isSending}
            type="submit"
            className="rounded-full h-11 w-full cursor-pointer text-base"
          >
            {isSending ? <span className="loader"></span> : "Verify"}
          </Button>
        </form>
      </Form>
    </>
  );
};

export default PhoneNumberForm;
