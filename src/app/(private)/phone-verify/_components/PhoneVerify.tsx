"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { invalidatePath } from "@/lib/Actions/Revalidate.action";
import { getErrorMessage } from "@/lib/getErrorMessage";
import {
  useResendPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
} from "@/redux/api/authApi";
import PhoneNumberForm from "./PhoneNumberForm";
import PhoneOtpForm from "./PhoneOtpForm";

const RESEND_SECONDS = 60;

const PhoneVerify = ({ savedPhone, nextPath }: { savedPhone: string; nextPath: string }) => {
  const router = useRouter();
  const [requestOtp, { isLoading: isSending, error: sendError, reset: resetSend }] = useResendPhoneOtpMutation();
  const [verifyOtp, { isLoading: isVerifying, error: verifyError, reset: resetVerify }] = useVerifyPhoneOtpMutation();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState(savedPhone);
  const [token, setToken] = useState("");
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // used for both the first code and resends
  const sendOtp = async (value: string) => {
    resetVerify();
    try {
      const res = await requestOtp({ phone: value }).unwrap();
      setToken(res.data.token);
      setPhone(value);
      setCountdown(RESEND_SECONDS);
      setStep("otp");
    } catch {
      // shown in the form through sendError
    }
  };

  const handleVerify = async (otp: string) => {
    resetSend();
    try {
      await verifyOtp({ otp, token }).unwrap();
    } catch {
      return; // shown in the form through verifyError
    }

    await invalidatePath("/profile");
    router.replace(nextPath);
  };

  const handleChangeNumber = () => {
    resetSend();
    setStep("phone");
  };

  const sendErrorMessage = sendError
    ? getErrorMessage(sendError, "Failed to send verification code")
    : "";
  const verifyErrorMessage = verifyError
    ? getErrorMessage(verifyError, "Failed to verify code")
    : "";

  return (
    <Card className="max-w-lg mx-auto shadow-none border-none py-0">
      <CardContent>
        {step === "phone" ? (
          <PhoneNumberForm
            defaultPhone={phone}
            isSending={isSending}
            errorMessage={sendErrorMessage}
            onSubmit={sendOtp}
          />
        ) : (
          <PhoneOtpForm
            phone={phone}
            countdown={countdown}
            isVerifying={isVerifying}
            isResending={isSending}
            errorMessage={verifyErrorMessage || sendErrorMessage}
            onSubmit={handleVerify}
            onResend={() => sendOtp(phone)}
            onChangeNumber={handleChangeNumber}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default PhoneVerify;
