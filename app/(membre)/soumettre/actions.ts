"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { creerProjet } from "@/lib/data";
import { projetSchema, type ProjetFormulaire } from "@/lib/schemas";

export type EtatFormulaire = {
  erreurs?: Partial<Record<keyof ProjetFormulaire, string[]>>;
  valeurs?: Record<string, string>;
};

function valeurTexte(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

export async function soumettreProjet(
  _etat: EtatFormulaire,
  formData: FormData,
): Promise<EtatFormulaire> {
  // TODO S5 : vérifier la session et le rôle avant toute écriture.

  const brut = {
    titre: formData.get("titre"),
    description: formData.get("description"),
    domaineId: formData.get("domaineId"),
    annee: formData.get("annee"),
    lienDemo: formData.get("lienDemo"),
    lienCode: formData.get("lienCode"),
    commentairesActifs: formData.get("commentairesActifs"),
  };

  const resultat = projetSchema.safeParse(brut);

  if (!resultat.success) {
    return {
      erreurs: resultat.error.flatten().fieldErrors,
      valeurs: {
        titre: valeurTexte(brut.titre),
        description: valeurTexte(brut.description),
        domaineId: valeurTexte(brut.domaineId),
        annee: valeurTexte(brut.annee),
        lienDemo: valeurTexte(brut.lienDemo),
        lienCode: valeurTexte(brut.lienCode),
        commentairesActifs: brut.commentairesActifs === "on" ? "on" : "",
      },
    };
  }

  const projet = await creerProjet(resultat.data);

  revalidatePath("/");
  redirect(`/projets/${projet.id}`);
}