import Container from "@/components/shared/Container";
import { isSafePath } from "@/lib/authCallback";
import { GetMyProfile } from "@/lib/services/UserDetails";
import { IUser } from "@/types";
import { redirect } from "next/navigation";
import PhoneVerify from "./_components/PhoneVerify";

export const metadata = {
  title: "Verify Phone Number",
  description: "Verify your phone number",
};

const DEFAULT_NEXT = "/profile/edit";

// ?next= must be a path on this site, and not this page (verified users would loop)
const resolveNext = (next?: string | string[]) => {
  const path = Array.isArray(next) ? next[0] : next;
  return isSafePath(path) && !/^\/phone-verify(?:[/?#]|$)/.test(path) ? path : DEFAULT_NEXT;
};

export default async function PhoneVerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const nextPath = resolveNext((await searchParams).next);
  const profile = (await GetMyProfile()) as { data: IUser };
  const user = profile?.data;

  if (user?.auth?.isPhoneVerified) {
    redirect(nextPath);
  }

  return (
    <div className="py-5 lg:py-8">
      <Container>
        <PhoneVerify savedPhone={user?.phone ?? ""} nextPath={nextPath} />
      </Container>
    </div>
  );
}
