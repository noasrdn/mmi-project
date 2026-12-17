
import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import FormulaireSoumission from "./FormulaireSoumission";

export default function SubmitProjectPage() {
  return (
    <Suspense
      fallback={
        <p className="p-12 text-center">
          Chargement du formulaire…
        </p>
      }
    >
      <FormulaireAvecDomaines />
    </Suspense>
  );
}

async function FormulaireAvecDomaines() {
  // Attend une vraie requête avant d'accéder aux données dynamiques.
  await connection();

  const domaines = await db.domaine.findMany({
    select: {
      id: true,
      nom: true,
    },
    orderBy: {
      nom: "asc",
    },
  });

  return <FormulaireSoumission domaines={domaines} />;
}
