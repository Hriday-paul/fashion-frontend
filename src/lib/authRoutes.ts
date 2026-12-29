import { UserRole } from "@/types";

// roles that fill in /sign-up/[role]/contact between OTP verification and the finish page
export const CONTACT_STEP_ROLES: UserRole[] = [
  UserRole.CHARITABLE_ORGANIZATION,
  UserRole.CHARITY_SHOP,
  UserRole.ECO_FRIENDLY_STORE,
];

export const authRoutes = [
  "/sign-up",
  "/sign-in",
  "/verify-otp",
  "/set-new-password",
  "/forget-password",
];