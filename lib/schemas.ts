import { z } from "zod";
import { domaines } from "./data";

export const projetSchema = z.object({
  titre: z
    .string()
    .trim()
    .min(3, "Le titre doit faire au moins 3 caractères.")
    .max(80, "Le titre ne peut pas dépasser 80 caractères."),
  description: z
    .string()
    .trim()
    .min(20, "La description doit faire au moins 20 caractères.")
    .max(500, "La description ne peut pas dépasser 500 caractères."),
  domaineId: z
    .string()
    .min(1, "Choisis un domaine.")
    .refine(
      (id) => domaines.some((domaine) => domaine.id === id),
      "Choisis un domaine existant.",
    ),
  annee: z.coerce
    .number({ error: "L'année doit être un nombre." })
    .int()
    .min(2000, "Année invalide.")
    .max(new Date().getFullYear(), "Année invalide."),
  lienDemo: z.preprocess(
    (value) => (value === null ? "" : value),
    z.string().trim().url("Lien invalide.").or(z.literal("")),
  ),
  lienCode: z.preprocess(
    (value) => (value === null ? "" : value),
    z.string().trim().url("Lien invalide.").or(z.literal("")),
  ),
  commentairesActifs: z.preprocess(
    (value) => (value === null ? false : value === "on" ? true : value),
    z.boolean({ error: "Valeur de commentaire invalide." }),
  ),
});

export type ProjetFormulaire = z.infer<typeof projetSchema>;
export type ProjetFormulaireInput = z.input<typeof projetSchema>;