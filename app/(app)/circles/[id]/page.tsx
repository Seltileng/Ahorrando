import { Suspense } from "react";
import type { Metadata } from "next";
import { CircleDetailClient } from "./CircleDetailClient";

export const metadata: Metadata = {
  title: "Circle",
  description: "Payout rotation, member payment status, reserve buffer and transaction history.",
};

export default function CirclePage() {
  return (
    <Suspense fallback={null}>
      <CircleDetailClient />
    </Suspense>
  );
}
