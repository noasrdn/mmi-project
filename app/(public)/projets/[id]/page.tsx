import { notFound } from "next/navigation";
import { getProjet } from "@/lib/data";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProjetPage({ params }: Props) {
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