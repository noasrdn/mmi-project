
"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ProjectActionState } from "@/lib/schemas";
import { projetSchema } from "@/lib/schemas";

export async function modifierProjet(
  _etat: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return { message: "Tu dois être connecté." };
  }

  const projectId = String(formData.get("projectId") ?? "");

  const resultat = projetSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    year: String(formData.get("year") ?? ""),
    domain: String(formData.get("domain") ?? ""),
    commentsEnabled: formData.get("commentsEnabled") === "on",
  });

  if (!resultat.success) {
    return { errors: resultat.error.flatten().fieldErrors };
  }

  try {
    const projet = await db.projet.findFirst({
      where: {
        id: projectId,
        auteurId: session.user.id,
      },
    });

    if (!projet) {
      return { message: "Projet introuvable ou accès refusé." };
    }

    const domaine = await db.domaine.findUnique({
      where: { id: resultat.data.domain },
    });

    if (!domaine) {
      return {
        errors: { domain: ["La matière sélectionnée n'existe pas."] },
      };
    }

    await db.projet.update({
      where: { id: projet.id },
      data: {
        titre: resultat.data.title,
        description: resultat.data.description,
        annee: resultat.data.year,
        domaineId: domaine.id,
        commentairesActifs: resultat.data.commentsEnabled,
      },
    });

    revalidatePath(`/projets/${projet.id}`);
    revalidatePath(`/projets/${projet.id}/modifier`);
    revalidatePath("/");

    return {
      message: "Ton projet a bien été modifié !",
      projectId: projet.id,
    };
  } catch (erreur) {
    console.error("Erreur lors de la modification du projet :", erreur);
    return { message: "Une erreur est survenue. Réessaie." };
  }
}

export async function supprimerMedia(mediaId: string, projectId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return { success: false, message: "Tu dois être connecté." };
  }

  try {
    const media = await db.media.findFirst({
      where: {
        id: mediaId,
        projetId: projectId,
        projet: {
          auteurId: session.user.id,
        },
      },
    });

    if (!media) {
      return {
        success: false,
        message: "Média introuvable ou accès refusé.",
      };
    }

    // Supprimer le fichier distant avant son enregistrement en base.
    await del(media.url);

    await db.media.delete({
      where: { id: media.id },
    });

    revalidatePath(`/projets/${projectId}`);
    revalidatePath(`/projets/${projectId}/modifier`);

    return { success: true, message: "Média supprimé." };
  } catch (erreur) {
    console.error("Erreur lors de la suppression du média :", erreur);
    return {
      success: false,
      message: "Impossible de supprimer ce média.",
    };
  }
}


export async function supprimerProjet(projectId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return {
      success: false,
      message: "Tu dois être connecté.",
    };
  }

  try {
    const projet = await db.projet.findFirst({
      where: {
        id: projectId,
        auteurId: session.user.id,
      },
      include: {
        medias: true,
      },
    });

    if (!projet) {
      return {
        success: false,
        message: "Projet introuvable ou accès refusé.",
      };
    }

    // Supprimer les fichiers de Vercel Blob s'il y en a.
    const urls = projet.medias.map((media) => media.url);

    if (urls.length > 0) {
      await del(urls);
    }

    // Supprimer le projet et ses relations en cascade dans Neon.
    await db.projet.delete({
      where: {
        id: projet.id,
      },
    });

    revalidatePath("/");
    revalidatePath(`/projets/${projectId}`);

    return {
      success: true,
      message: "Ton projet a bien été supprimé.",
    };
  } catch (erreur) {
    console.error("Erreur lors de la suppression du projet :", erreur);

    return {
      success: false,
      message: "Impossible de supprimer ce projet. Réessaie.",
    };
  }
}
