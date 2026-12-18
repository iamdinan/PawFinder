import { Suspense } from "react";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { NewPetForm } from "@/components/pets/new-pet-form";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Report a missing pet",
};

export default function NewPetPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <Suspense
        fallback={
          <Skeleton
            aria-label="Loading form"
            className="h-[36rem] rounded-xl"
          />
        }
      >
        <ProtectedNewPetForm />
      </Suspense>
    </main>
  );
}

async function ProtectedNewPetForm() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  return <NewPetForm />;
}
