
"use server";

import { headers } from "next/headers";
import { randomUUID } from "node:crypto";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ProjectActionState } from "@/lib/schemas";
import { projetSchema } from "@/lib/schemas";

function creerSlug(titre: string) {
  const base = titre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${base}-${randomUUID().slice(0, 8)}`;
}

export async function submitProject(
  _etat: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  // 1. Vérifier la connexion
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return {
      message: "Tu dois être connecté pour soumettre un projet.",
    };
  }

  // 2. Vérifier les données du formulaire
  const resultat = projetSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    year: String(formData.get("year") ?? ""),
    domain: String(formData.get("domain") ?? ""),
    commentsEnabled: formData.get("commentsEnabled") === "on",
  });

  if (!resultat.success) {
    return {
      errors: resultat.error.flatten().fieldErrors,
    };
  }

  const donnees = resultat.data;

  try {
    // 3. Vérifier que le domaine existe
    const domaine = await db.domaine.findUnique({
      where: {
        id: donnees.domain,
      },
    });

    if (!domaine) {
      return {
        errors: {
          domain: ["La matière sélectionnée n'existe pas."],
        },
      };
    }

    // 4. Vérifier que l'utilisateur existe toujours
    const utilisateur = await db.utilisateur.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!utilisateur) {
      return {
        message: "Ton compte est introuvable. Reconnecte-toi.",
      };
    }

 // 5. Créer le projet dans la base de données
const projet = await db.projet.create({
  data: {
    slug: creerSlug(donnees.title),
    titre: donnees.title,
    description: donnees.description,
    annee: donnees.year,
    lienDemo: null,
    lienCode: null,
    commentairesActifs: donnees.commentsEnabled,
    auteurId: utilisateur.id,
    domaineId: domaine.id,
  },
});

return {
  message: "Ton projet a bien été enregistré !",
  projectId: projet.id,
};
  } catch (erreur) {
    console.error("Erreur lors de la création du projet :", erreur);

    return {
      message: "Une erreur est survenue lors de l'enregistrement. Réessaie.",
    };
  }
}
