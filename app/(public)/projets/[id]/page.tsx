import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProjet } from "@/lib/data";

type Props = {
  params: Promise<{ id: string }>;
};

// Suspense : params et la base de données ne sont connus qu'à la requête
export default function ProjetPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-12 text-center">Chargement du projet…</p>}>
      <DetailProjet params={params} />
    </Suspense>
  );
}

async function DetailProjet({ params }: Props) {
  const { id } = await params;
  const projet = await getProjet(id);

  if (!projet) {
    notFound();
  }

  return (
    <main>
      <h1>{projet.titre}</h1>
      <p>{projet.description}</p>
      <p>Année : {projet.annee}</p>
      <p>Domaine : {projet.domaine.nom}</p>
      <p>
        Auteur : {projet.auteur.prenom} {projet.auteur.nom}
      </p>
    </main>
  );
}
