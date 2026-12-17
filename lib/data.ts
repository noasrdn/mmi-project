
import { db } from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";
import { reseaux, type Reseau } from "@/lib/reseaux";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export type { Reseau };

// ---------- Types utilisés par les composants ----------

export type Domaine = {
  id: string;
  nom: string;
};

export type Iut = {
  id: string;
  nom: string;
  ville: string;
};

export type Auteur = {
  id: string;
  prenom: string;
  nom: string;
  verifie: boolean;
  banniere?: string; // URL de l'image de bannière
  photo?: string; // URL de la photo de profil
  iut: Iut;
};

// Utilisateur complet, pour la page profil
export type Utilisateur = Auteur & {
  email: string;
  role: "ETUDIANT" | "ADMIN";
  creeLe: string;
  bio?: string;
  reseaux: Partial<Record<Reseau, string>>; // seuls les liens remplis
};

type Media = {
  id: string;
  url: string;
  type: "IMAGE" | "VIDEO" | "PDF";
};

export type Commentaire = {
  id: string;
  contenu: string;
  auteur: string;
  creeLe: string;
};

export type Projet = {
  id: string;
  titre: string;
  description: string;
  annee: number;
  lienDemo?: string;
  lienCode?: string;
  commentairesActifs: boolean;
  projetDuMois: boolean;
  auteur: Auteur;
  domaine: Domaine;
  medias: Media[];
  commentaires: Commentaire[];
};

export type Filtres = {
  iut?: string;
  domaine?: string;
  annee?: number;
  recherche?: string;
};

// ---------- Relations Prisma ----------

const includeProjet = {
  auteur: {
    include: {
      iut: true,
    },
  },
  domaine: true,
  medias: {
    orderBy: {
      ordre: "asc",
    },
  },
  commentaires: {
    include: {
      auteur: {
        select: {
          prenom: true,
          nom: true,
        },
      },
    },
    orderBy: {
      creeLe: "desc",
    },
  },
} satisfies Prisma.ProjetInclude;

type ProjetAvecRelations = Prisma.ProjetGetPayload<{
  include: typeof includeProjet;
}>;

// ---------- Conversion des données ----------

function formaterProjet(projet: ProjetAvecRelations): Projet {
  return {
    id: projet.id,
    titre: projet.titre,
    description: projet.description,
    annee: projet.annee,
    lienDemo: projet.lienDemo ?? undefined,
    lienCode: projet.lienCode ?? undefined,
    commentairesActifs: projet.commentairesActifs,
    projetDuMois: projet.projetDuMois,

    auteur: {
      id: projet.auteur.id,
      prenom: projet.auteur.prenom,
      nom: projet.auteur.nom,
      verifie: projet.auteur.verifie,
      iut: {
        id: projet.auteur.iut.id,
        nom: projet.auteur.iut.nom,
        ville: projet.auteur.iut.ville,
      },
    },

    domaine: {
      id: projet.domaine.id,
      nom: projet.domaine.nom,
    },

    medias: projet.medias.map((media) => ({
      id: media.id,
      url: media.url,
      type: media.type,
    })),

    commentaires: projet.commentaires.map((commentaire) => ({
      id: commentaire.id,
      contenu: commentaire.contenu,
      auteur: `${commentaire.auteur.prenom} ${commentaire.auteur.nom}`,
      creeLe: commentaire.creeLe.toISOString(),
    })),
  };
}

// ---------- Lectures depuis PostgreSQL ----------

export async function getProjets(
  filtres: Filtres = {},
): Promise<Projet[]> {
  const recherche = filtres.recherche?.trim();

  const projets = await db.projet.findMany({
    where: {
      ...(filtres.iut
        ? {
            auteur: {
              iutId: filtres.iut,
            },
          }
        : {}),

      ...(filtres.domaine
        ? {
            domaineId: filtres.domaine,
          }
        : {}),

      ...(filtres.annee
        ? {
            annee: filtres.annee,
          }
        : {}),

      ...(recherche
        ? {
            titre: {
              contains: recherche,
              mode: "insensitive",
            },
          }
        : {}),
    },
    include: includeProjet,
    orderBy: {
      creeLe: "desc",
    },
  });

  return projets.map(formaterProjet);
}

export async function getProjet(id: string): Promise<Projet | null> {
  const projet = await db.projet.findUnique({
    where: { id },
    include: includeProjet,
  });

  return projet ? formaterProjet(projet) : null;
}

export async function getProjetDuMois(): Promise<Projet | null> {
  const projet = await db.projet.findFirst({
    where: {
      projetDuMois: true,
    },
    include: includeProjet,
    orderBy: {
      creeLe: "desc",
    },
  });

  return projet ? formaterProjet(projet) : null;
}

export async function getDomaines(): Promise<Domaine[]> {
  return db.domaine.findMany({
    orderBy: {
      nom: "asc",
    },
  });
}

export async function getIuts(): Promise<Iut[]> {
  return db.iut.findMany({
    orderBy: {
      nom: "asc",
    },
  });
}

// ---------- Profil ----------

// TODO S5 : renvoyer l'utilisateur de la session (cookie) au lieu du premier étudiant
export async function getUtilisateurConnecte(): Promise<Utilisateur | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) return null;

  const utilisateur = await db.utilisateur.findUnique({
    where: { id: session.user.id },
    include: { iut: true },
  });

  if (!utilisateur) return null;

  return {
    id: utilisateur.id,
    prenom: utilisateur.prenom,
    nom: utilisateur.nom,
    email: utilisateur.email,
    role: utilisateur.role,
    verifie: utilisateur.verifie,
    banniere: utilisateur.banniere ?? undefined,
    photo: utilisateur.photo ?? undefined,
    creeLe: utilisateur.creeLe.toISOString(),
    bio: utilisateur.bio ?? undefined,
    reseaux: Object.fromEntries(
      reseaux.flatMap((r) => (utilisateur[r] ? [[r, utilisateur[r]]] : [])),
    ),
    iut: {
      id: utilisateur.iut.id,
      nom: utilisateur.iut.nom,
      ville: utilisateur.iut.ville,
    },
  };
}

export async function getProjetsParAuteur(auteurId: string): Promise<Projet[]> {
  const projets = await db.projet.findMany({
    where: { auteurId },
    include: includeProjet,
    orderBy: { creeLe: "desc" },
  });

  return projets.map(formaterProjet);
}

export async function getFavoris(utilisateurId: string): Promise<Projet[]> {
  const favoris = await db.favori.findMany({
    where: { utilisateurId },
    include: { projet: { include: includeProjet } },
    orderBy: { creeLe: "desc" },
  });

  return favoris.map((favori) => formaterProjet(favori.projet));
}
