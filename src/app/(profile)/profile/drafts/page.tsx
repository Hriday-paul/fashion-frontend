import React from "react";
import DraftsContainer from "./_components/DraftsContainer";

export const metadata = {
  title: "Your Drafts",
  description: "Continue the listings you saved as drafts.",
};

async function DraftsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;

  return <DraftsContainer defaultTab={tab === "assisted" ? "ASSISTED" : "SELL"} />;
}

export default DraftsPage;
