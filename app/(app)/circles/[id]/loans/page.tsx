import { Suspense } from "react";
import type { Metadata } from "next";
import { LoansClient } from "./LoansClient";

export const metadata: Metadata = {
  title: "Emergency advances",
  description: "Request an advance from the circle's reserve buffer, see the fee before confirming and vote on requests.",
};

export default function LoansPage() {
  return (
    <Suspense fallback={null}>
      <LoansClient />
    </Suspense>
  );
}
