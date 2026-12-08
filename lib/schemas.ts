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