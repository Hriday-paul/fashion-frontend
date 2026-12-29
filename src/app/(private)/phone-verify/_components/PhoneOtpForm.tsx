"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import Alert from "@/components/ui/Alert";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

const otpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});

interface PhoneOtpFormProps {
  phone: string;
  countdown: number;
  isVerifying: boolean;
  isResending: boolean;
  errorMessage: string;
  onSubmit: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
  onChangeNumber: () => void;
}

const PhoneOtpForm = ({
  phone,
  countdown,
  isVerifying,
  isResending,
  errorMessage,
  onSubmit,
  onResend,
  onChangeNumber,
}: PhoneOtpFormProps) => {
  const form = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const handleResend = async () => {
    form.reset(); // a new code replaces the old one
    await onResend();
  };

  return (
    <>
      <div className="my-5 lg:my-8 space-y-2">
        <h3 className="text-2xl md:text-3xl font-bold text-center">Enter Verification Code</h3>
        <p className="text-secondary-gray text-center">
          A 6-digit code has been sent to{" "}
          <span className="font-semibold text-gray-900">{phone}</span>.
        </p>
        <button
          type="button"
          onClick={onChangeNumber}
          disabled={isVerifying || isResending}
          className="mx-auto flex items-center gap-1 text-sm font-medium text-secondary-gray hover:text-gray-900 cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="size-3.5" />
          Change number
        </button>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(({ otp }) => onSubmit(otp))}
          className="md:space-y-6 space-y-4"
        >
          <FormField
            control={form.control}
            name="otp"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <InputOTP maxLength={6} value={field.value} onChange={field.onChange}>
                    <InputOTPGroup className="gap-x-2 mx-auto">
                      {Array.from({ length: 6 }, (_, index) => (
                        <InputOTPSlot
                          key={index}
                          index={index}
                          className="border size-10 sm:size-12 lg:size-16 text-xl"
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="text-center text-sm text-secondary-gray">
            {countdown > 0 ? (
              <p>
                Resend code in{" "}
                <span className="font-semibold text-gray-900">{countdown}s</span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending || isVerifying}
                className="inline-flex items-center gap-1.5 font-semibold text-primary-black hover:underline cursor-pointer disabled:opacity-50"
              >
                {isResending && <Loader2 className="size-3.5 animate-spin" />}
                {isResending ? "Resending..." : "Didn't receive code? Resend OTP"}
              </button>
            )}
          </div>

          <Alert type="error" message={errorMessage} show={Boolean(errorMessage)} />

          <Button
            disabled={isVerifying || isResending}
            type="submit"
            className="rounded-full h-11 w-full cursor-pointer text-base"
          >
            {isVerifying ? <span className="loader"></span> : "Verify"}
          </Button>
        </form>
      </Form>
    </>
  );
};

export default PhoneOtpForm;
