import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminClient } from "./AdminClient";

export const metadata: Metadata = {
  title: "Cooperative admin",
  description: "Cooperative overview, collections chart, member table and mock report export.",
};

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminClient />
    </Suspense>
  );
}
