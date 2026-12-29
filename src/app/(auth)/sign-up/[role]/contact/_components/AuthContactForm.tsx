"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoadScriptNext } from "@react-google-maps/api";
import { isValidPhoneNumber } from "react-phone-number-input";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/ui/PhoneInput";
import SelectAddress from "@/app/(public)/checkout/cart/[cartGroupId]/_components/Billing/SelectAddress";
import { optionalUrl } from "@/components/shared/UserProfile/MyProfile/Schema";
import { EnvConfig } from "@/config";
import { getRoleKey } from "@/data/dummyData.tsx/userRoleData";
import { useSubmitAuthContactMutation } from "@/redux/api/authApi";
import { UserRole } from "@/types";
import { cn } from "@/lib/utils";

const contactSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .refine((value) => !value || isValidPhoneNumber(value), {
      message: "Please enter a valid phone number",
    }),
  // named streetAddress because the shared SelectAddress input writes to that field
  streetAddress: z
    .string()
    .trim()
    .min(1, "Address is required")
    .max(255, "Address must not exceed 255 characters"),
  website: optionalUrl,
});

type ContactFormValues = z.infer<typeof contactSchema>;

const AuthContactForm = ({ role }: { role: UserRole }) => {
  const router = useRouter();
  const [submitContact, { isLoading }] = useSubmitAuthContactMutation();

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      phoneNumber: "",
      streetAddress: "",
      website: "",
    },
  });

  const setAddressValue = (name: keyof ContactFormValues, value: string) =>
    form.setValue(name, value, { shouldValidate: form.formState.isSubmitted });

  const onSubmit = async (values: ContactFormValues) => {
    const website = values.website?.trim();

    try {
      await submitContact({
        phone: values.phoneNumber,
        address: values.streetAddress,
        ...(website && {
          website: website.startsWith("www.") ? `https://${website}` : website,
        }),
      }).unwrap();

      router.push(`/sign-up/${getRoleKey(role)}/finish`);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to save contact details");
    }
  };

  return (
    <Card className="max-w-lg mx-auto shadow-none border-none py-0">
      <CardContent className="space-y-6">
        <div className="my-4 md:my-5 lg:my-6 space-y-2">
          <h3 className="text-2xl md:text-3xl font-bold text-center text-gray-900">
            Contact Details
          </h3>
          <p className="text-secondary-gray text-sm lg:text-base text-center">
            Tell us how to reach you before completing your verification.
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="md:space-y-6 space-y-4"
          >

            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <div className="flex items-center gap-2 rounded border border-[#e1e1e1] bg-white focus-within:border-neutral-900 transition-colors py-0.5">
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

            <LoadScriptNext
              googleMapsApiKey={EnvConfig.MAP_KEY!}
              libraries={["places"]}
            >
              <SelectAddress
                control={form.control}
                setValue={setAddressValue}
                label={
                  <>
                    Address <span className="text-red-500">*</span>
                  </>
                }
                fullAddress
              />
            </LoadScriptNext>

            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website Link (optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://...."
                      {...field}
                      className="bg-white border-[#e1e1e1] rounded shadow-none focus-visible:ring-0 focus:ring-0 focus:border focus-visible:border-primary-black !text-base !py-5 px-3"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              variant="default"
              disabled={isLoading}
              type="submit"
              className="rounded-full h-11 w-full cursor-pointer text-base"
            >
              {isLoading ? <span className="loader"></span> : "Continue"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default AuthContactForm;
