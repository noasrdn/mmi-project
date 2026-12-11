// Réseaux sociaux affichables sur un profil (utilisable côté client et serveur)
export const reseaux = [
  "instagram",
  "linkedin",
  "github",
  "behance",
  "siteWeb",
] as const;

export type Reseau = (typeof reseaux)[number];
