"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { creerProjet } from "@/lib/data";
import { projetSchema, type ProjectActionState } from "@/lib/schemas";

export async function submitProject(
  _etat: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  // TODO S5 : vérifier la session et le rôle avant toute écriture.

  const resultat = projetSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    year: String(formData.get("year") ?? ""),
    domain: String(formData.get("domain") ?? ""),
    demoUrl: String(formData.get("demoUrl") ?? ""),
    codeUrl: String(formData.get("codeUrl") ?? ""),
    commentsEnabled: formData.get("commentsEnabled") === "on",
  });

  if (!resultat.success) {
    return { errors: resultat.error.flatten().fieldErrors };
  }

  const d = resultat.data;
  const projet = await creerProjet({
    titre: d.title,
    description: d.description,
    annee: d.year,
    domaine: d.domain,
    lienDemo: d.demoUrl,
    lienCode: d.codeUrl,
    commentairesActifs: d.commentsEnabled,
  });

  revalidatePath("/");
  redirect(`/projets/${projet.id}`);
}