import { Suspense } from "react";
import type { Metadata } from "next";
import { NewCircleClient } from "./NewCircleClient";

export const metadata: Metadata = {
  title: "Start a circle",
  description: "Set up a savings circle: name, contribution, frequency, members, payout order and approval rule.",
};

export default function NewCirclePage() {
  return (
    <Suspense fallback={null}>
      <NewCircleClient />
    </Suspense>
  );
}
