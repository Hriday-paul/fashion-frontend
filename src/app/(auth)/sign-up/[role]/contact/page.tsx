import Container from "@/components/shared/Container";
import { roleOptions } from "@/data/dummyData.tsx/userRoleData";
import { CONTACT_STEP_ROLES } from "@/lib/authRoutes";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@/types";
import AuthContactForm from "./_components/AuthContactForm";

export const metadata = {
  title: "Contact Details",
  description: "Add your contact details to continue your registration",
};

export default async function AuthContactPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  const db_role = roleOptions[role];

  if (!db_role) {
    return notFound();
  }

  if (db_role === UserRole.INDIVIDUAL_USER) {
    redirect("/sign-in");
  }

  // the other roles have no contact step
  if (!CONTACT_STEP_ROLES.includes(db_role)) {
    return notFound();
  }

  return (
    <div className="lg:space-y-12 space-y-7 py-5 lg:py-8">
      <Container>
        <AuthContactForm role={db_role} />
      </Container>
    </div>
  );
}
