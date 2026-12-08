import { Suspense } from "react";
import { EditPropertyClient } from "@/components/edit-property-client";

export default function EditPropertyPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading property...</div>}>
      <EditPropertyClient />
    </Suspense>
  );
}
