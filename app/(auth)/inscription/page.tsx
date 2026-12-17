import { Suspense } from "react";
import { db } from "@/lib/db";
import InscriptionForm from "./InscriptionForm";

export default function InscriptionPage() {
  return (
    <main>
      <Suspense fallback={<p className="px-6 py-12 text-center">Chargement du formulaire...</p>}>
        <InscriptionContent />
      </Suspense>
    </main>
  );
}

async function InscriptionContent() {
  const iuts = await db.iut.findMany({
    orderBy: {
      nom: "asc",
    },
    select: {
      id: true,
      nom: true,
      ville: true,
    },
  });

  return <InscriptionForm iuts={iuts} />;
}