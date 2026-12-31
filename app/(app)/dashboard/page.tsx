import { Suspense } from "react";
import type { Metadata } from "next";
import { DashboardClient, DashboardSkeleton } from "./DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your circles, next contribution, next payout and alerts.",
};

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardClient />
    </Suspense>
  );
}
