// Données factices. En S5, chaque fonction exportée sera remplacée
// par une requête Prisma, sans changer sa signature.

export type Domaine = { id: string; nom: string };
export type Iut = { id: string; nom: string; ville: string };

export type Auteur = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  role: "ETUDIANT" | "ADMIN";
  verifie: boolean;
  banniere?: string; // URL de l'image de bannière
  photo?: string; // URL de la photo de profil
  creeLe: string;
  iut: Iut;
};

export type Media = { id: string; url: string; type: "IMAGE" | "VIDEO" };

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

const domaines: Domaine[] = [
  { id: "design", nom: "Design graphique" },
  { id: "web", nom: "Développement web" },
  { id: "video", nom: "Audiovisuel" },
  { id: "communication", nom: "Communication" },
  { id: "autre", nom: "Autre" },
];

const iuts: Iut[] = [
  { id: "dijon", nom: "IUT de Dijon", ville: "Dijon" },
  { id: "toulouse", nom: "IUT de Toulouse", ville: "Toulouse" },
  { id: "lyon", nom: "IUT Lyon 1", ville: "Lyon" },
];

const auteurs: Auteur[] = [
  {
    id: "u1",
    prenom: "Camille",
    nom: "Martin",
    email: "camille.martin@exemple.fr",
    role: "ETUDIANT",
    verifie: true,
    creeLe: "2025-09-15",
    iut: iuts[0],
  },
  {
    id: "u2",
    prenom: "Lucas",
    nom: "Bernard",
    email: "lucas.bernard@exemple.fr",
    role: "ETUDIANT",
    verifie: true,
    creeLe: "2025-10-02",
    iut: iuts[1],
  },
  {
    id: "u3",
    prenom: "Inès",
    nom: "Petit",
    email: "ines.petit@exemple.fr",
    role: "ETUDIANT",
    verifie: false,
    creeLe: "2026-01-20",
    iut: iuts[2],
  },
];

const projets: Projet[] = [
  {
    id: "systeme-solaire-3d",
    titre: "Système solaire en 3D",
    description:
      "Visite interactive du système solaire avec Three.js : orbites animées, textures des planètes et fiches d'information au clic.",
    annee: 2026,
    lienDemo: "https://exemple.fr/solaire",
    lienCode: "https://github.com/exemple/solaire",
    commentairesActifs: true,
    projetDuMois: true,
    auteur: auteurs[0],
    domaine: domaines[1],
    medias: [
      { id: "m1", url: "/medias/solaire-1.jpg", type: "IMAGE" },
      { id: "m2", url: "/medias/solaire-2.mp4", type: "VIDEO" },
    ],
    commentaires: [
      {
        id: "c1",
        contenu: "Les orbites sont superbes, bravo !",
        auteur: "Lucas",
        creeLe: "2026-11-20",
      },
    ],
  },
  {
    id: "borne-musee",
    titre: "Borne interactive de musée",
    description:
      "Borne à deux écrans pour un musée fictif, autour d'une œuvre majeure : parcours de visite, contenus audio et anecdotes.",
    annee: 2026,
    lienDemo: "https://exemple.fr/borne",
    commentairesActifs: true,
    projetDuMois: false,
    auteur: auteurs[1],
    domaine: domaines[0],
    medias: [{ id: "m3", url: "/medias/borne-1.jpg", type: "IMAGE" }],
    commentaires: [],
  },
  {
    id: "clip-complexe-nautique",
    titre: "Clip d'ouverture d'un complexe nautique",
    description:
      "Clip promotionnel pour l'ouverture d'un complexe nautique : tournage, montage et étalonnage.",
    annee: 2025,
    commentairesActifs: false,
    projetDuMois: false,
    auteur: auteurs[2],
    domaine: domaines[2],
    medias: [{ id: "m4", url: "/medias/clip-1.mp4", type: "VIDEO" }],
    commentaires: [],
  },
];

// Favoris : utilisateurId -> ids des projets mis en favori
const favoris: Record<string, string[]> = {
  u1: ["borne-musee", "clip-complexe-nautique"],
};

// ---------- Fonctions de lecture (toutes async) ----------

// TODO S5 : renvoyer l'utilisateur de la session (cookie) au lieu de Camille
export async function getUtilisateurConnecte(): Promise<Auteur | null> {
  return auteurs[0];
}

export async function getProjetsParAuteur(auteurId: string): Promise<Projet[]> {
  return projets.filter((p) => p.auteur.id === auteurId);
}

export async function getFavoris(utilisateurId: string): Promise<Projet[]> {
  const ids = favoris[utilisateurId] ?? [];
  return projets.filter((p) => ids.includes(p.id));
}

export async function getProjets(filtres: Filtres = {}): Promise<Projet[]> {
  const recherche = filtres.recherche?.trim().toLowerCase();

  return projets.filter((p) => {
    if (filtres.iut && p.auteur.iut.id !== filtres.iut) return false;
    if (filtres.domaine && p.domaine.id !== filtres.domaine) return false;
    if (filtres.annee && p.annee !== filtres.annee) return false;
    if (recherche && !p.titre.toLowerCase().includes(recherche)) return false;
    return true;
  });
}

export async function getProjet(id: string): Promise<Projet | null> {
  return projets.find((p) => p.id === id) ?? null;
}

export async function getProjetDuMois(): Promise<Projet | null> {
  return projets.find((p) => p.projetDuMois) ?? null;
}

export async function getDomaines(): Promise<Domaine[]> {
  return domaines;
}

export async function getIuts(): Promise<Iut[]> {
  return iuts;
}

// ---------- Écriture (en mémoire, remplacée par Prisma en S5) ----------

export type NouveauProjet = {
  titre: string;
  description: string;
  annee: number;
  domaine: string; // nom du domaine, ex. "Audiovisuel"
  lienDemo?: string;
  lienCode?: string;
  commentairesActifs: boolean;
};

export async function creerProjet(donnees: NouveauProjet): Promise<Projet> {
  const domaine = domaines.find((d) => d.nom === donnees.domaine);
  if (!domaine) throw new Error("Domaine inconnu");

  const slug = donnees.titre
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const projet: Projet = {
    id: `${slug}-${projets.length + 1}`,
    titre: donnees.titre,
    description: donnees.description,
    annee: donnees.annee,
    lienDemo: donnees.lienDemo || undefined,
    lienCode: donnees.lienCode || undefined,
    commentairesActifs: donnees.commentairesActifs,
    projetDuMois: false,
    auteur: auteurs[0], // TODO S5 : utilisateur connecté
    domaine,
    medias: [],
    commentaires: [],
  };

  projets.push(projet);
  return projet;
}