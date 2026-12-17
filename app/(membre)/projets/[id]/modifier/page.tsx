
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import {
  getProjet,
  getUtilisateurConnecte,
  getDomaines,
} from "@/lib/data";
import FormulaireModification from "./FormulaireModification";

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  return (
    <Suspense
      fallback={
        <p className="p-12 text-center">
          Chargement du formulaire de modification…
        </p>
      }
    >
      <ContenuPage params={params} />
    </Suspense>
  );
}

async function ContenuPage({ params }: Props) {
  const { id } = await params;

  const utilisateur = await getUtilisateurConnecte();

  if (!utilisateur) {
    redirect("/connexion");
  }

  const projet = await getProjet(id);

  if (!projet) {
    notFound();
  }

  if (projet.auteur.id !== utilisateur.id) {
    redirect("/profil");
  }

  const domaines = await getDomaines();

  return (
    <FormulaireModification
      projet={projet}
      domaines={domaines}
    />
  );
}
