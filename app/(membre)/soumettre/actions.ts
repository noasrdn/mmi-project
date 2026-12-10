"use server";

import type { ProjectActionState } from "@/lib/schemas";
import { projetSchema } from "@/lib/schemas";

export async function submitProject(
  _etat: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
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
    return {
      errors: resultat.error.flatten().fieldErrors,
    };
  }

  return {
    message: "La création sera activée après la mise en place de l'authentification.",
  };
}