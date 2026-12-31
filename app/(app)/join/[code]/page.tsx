import { Suspense } from "react";
import type { Metadata } from "next";
import { JoinClient } from "./JoinClient";

export const metadata: Metadata = {
  title: "Join a circle",
  description: "Review the circle terms and rules, then accept your invitation.",
};

export default function JoinPage() {
  return (
    <Suspense fallback={null}>
      <JoinClient />
    </Suspense>
  );
}
