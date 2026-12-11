"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { getUtilisateurConnecte } from "@/lib/data";
import {
  profilSchema,
  TAILLE_MAX_IMAGE,
  TYPES_IMAGE,
  type ProfilActionState,
} from "@/lib/schemas";
import { enregistrerImage, supprimerImage } from "@/lib/uploads";

// Renvoie le fichier choisi, ou null si le champ est resté vide
function lireFichier(formData: FormData, champ: string): File | null {
  const valeur = formData.get(champ);
  return valeur instanceof File && valeur.size > 0 ? valeur : null;
}

function verifierImage(fichier: File | null): string | null {
  if (!fichier) return null;
  if (!TYPES_IMAGE.includes(fichier.type)) return "Format accepté : JPG, PNG, WebP ou GIF.";
  if (fichier.size > TAILLE_MAX_IMAGE) return "L'image ne doit pas dépasser 5 Mo.";
  return null;
}

export async function modifierProfil(
  _etat: ProfilActionState,
  formData: FormData,
): Promise<ProfilActionState> {
  // TODO S5 : utilisateur de la session
  const utilisateur = await getUtilisateurConnecte();
  if (!utilisateur) return { errors: { bio: ["Tu dois être connecté."] } };

  const texte = (champ: string) => String(formData.get(champ) ?? "");
  const resultat = profilSchema.safeParse({
    bio: texte("bio"),
    instagram: texte("instagram"),
    linkedin: texte("linkedin"),
    github: texte("github"),
    behance: texte("behance"),
    siteWeb: texte("siteWeb"),
  });

  const photo = lireFichier(formData, "photo");
  const banniere = lireFichier(formData, "banniere");
  const erreurPhoto = verifierImage(photo);
  const erreurBanniere = verifierImage(banniere);

  if (!resultat.success || erreurPhoto || erreurBanniere) {
    return {
      errors: {
        ...(resultat.success ? {} : resultat.error.flatten().fieldErrors),
        ...(erreurPhoto ? { photo: [erreurPhoto] } : {}),
        ...(erreurBanniere ? { banniere: [erreurBanniere] } : {}),
      },
    };
  }

  // ----- Images : nouvelle image, suppression, ou inchangée -----
  const ancien = await db.utilisateur.findUniqueOrThrow({
    where: { id: utilisateur.id },
    select: { photo: true, banniere: true },
  });

  async function traiterImage(
    fichier: File | null,
    champ: "photo" | "banniere",
  ): Promise<string | null | undefined> {
    if (fichier) return enregistrerImage(fichier, champ);
    if (formData.get(`supprimer-${champ}`) === "on") return null;
    return undefined; // pas de changement
  }

  const nouvellePhoto = await traiterImage(photo, "photo");
  const nouvelleBanniere = await traiterImage(banniere, "banniere");
  const photoInvalide = nouvellePhoto === null && photo !== null;
  const banniereInvalide = nouvelleBanniere === null && banniere !== null;
  if (photoInvalide || banniereInvalide) {
    // On n'enregistre rien : on retire l'autre image si elle vient d'être écrite
    if (!photoInvalide && photo) await supprimerImage(nouvellePhoto);
    if (!banniereInvalide && banniere) await supprimerImage(nouvelleBanniere);
    const message = ["Ce fichier n'est pas une image valide."];
    return {
      errors: {
        ...(photoInvalide ? { photo: message } : {}),
        ...(banniereInvalide ? { banniere: message } : {}),
      },
    };
  }

  const vide = (valeur: string) => valeur || null;
  const donnees = resultat.data;

  await db.utilisateur.update({
    where: { id: utilisateur.id },
    data: {
      bio: vide(donnees.bio),
      instagram: vide(donnees.instagram),
      linkedin: vide(donnees.linkedin),
      github: vide(donnees.github),
      behance: vide(donnees.behance),
      siteWeb: vide(donnees.siteWeb),
      ...(nouvellePhoto !== undefined ? { photo: nouvellePhoto } : {}),
      ...(nouvelleBanniere !== undefined ? { banniere: nouvelleBanniere } : {}),
    },
  });

  // Les anciennes images remplacées ou retirées ne servent plus
  if (nouvellePhoto !== undefined) await supprimerImage(ancien.photo);
  if (nouvelleBanniere !== undefined) await supprimerImage(ancien.banniere);

  refresh();
  return { succes: true, envoi: Date.now() };
}
