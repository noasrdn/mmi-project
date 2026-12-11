import { z } from "zod";

export const domaines = [
  "Design graphique",
  "Développement web",
  "Audiovisuel",
  "Communication",
  "Autre",
] as const;

const anneeMax = new Date().getFullYear() + 1;

export const projetSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Le titre doit faire au moins 3 caractères.")
    .max(100, "Le titre ne peut pas dépasser 100 caractères."),
  description: z
    .string()
    .trim()
    .min(20, "La description doit faire au moins 20 caractères.")
    .max(500, "La description ne peut pas dépasser 500 caractères."),
  year: z.coerce
    .number({ message: "L'année doit être un nombre." })
    .int("L'année doit être un nombre entier.")
    .min(2000, "L'année doit être supérieure ou égale à 2000.")
    .max(anneeMax, `L'année ne peut pas dépasser ${anneeMax}.`),
  domain: z.enum(domaines, { message: "Choisis un domaine." }),
  demoUrl: z.string().trim().url("Lien invalide.").or(z.literal("")),
  codeUrl: z.string().trim().url("Lien invalide.").or(z.literal("")),
  commentsEnabled: z.boolean(),
});

export type ProjectActionState = {
  errors?: Partial<
    Record<keyof z.infer<typeof projetSchema>, string[]>
  >;
  message?: string;
};

// ---------- Profil ----------

// Lien facultatif : vide, ou URL https vers le bon site
function lienReseau(domaines: string[], nom: string) {
  return z
    .string()
    .trim()
    .refine(
      (valeur) => {
        if (valeur === "") return true;
        try {
          const url = new URL(valeur);
          const hote = url.hostname.replace(/^www\./, "");
          return (
            url.protocol === "https:" &&
            (domaines.length === 0 ||
              domaines.some((d) => hote === d || hote.endsWith(`.${d}`)))
          );
        } catch {
          return false;
        }
      },
      domaines.length === 0
        ? "Lien invalide (il doit commencer par https://)."
        : `Lien ${nom} invalide (ex. https://${domaines[0]}/ton-profil).`,
    );
}

export const profilSchema = z.object({
  bio: z.string().trim().max(160, "La bio ne peut pas dépasser 160 caractères."),
  instagram: lienReseau(["instagram.com"], "Instagram"),
  linkedin: lienReseau(["linkedin.com"], "LinkedIn"),
  github: lienReseau(["github.com"], "GitHub"),
  behance: lienReseau(["behance.net"], "Behance"),
  siteWeb: lienReseau([], "site web"),
});

export const TAILLE_MAX_IMAGE = 5 * 1024 * 1024; // 5 Mo
export const TYPES_IMAGE = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export type ProfilActionState = {
  errors?: Partial<
    Record<keyof z.infer<typeof profilSchema> | "photo" | "banniere", string[]>
  >;
  succes?: boolean;
  envoi?: number; // change à chaque envoi réussi, pour refermer la fenêtre
};
