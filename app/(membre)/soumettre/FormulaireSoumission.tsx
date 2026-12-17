
"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { submitProject } from "./actions";
import type { ProjectActionState } from "@/lib/schemas";
import styles from "@/app/(auth)/inscription/InscriptionForm.module.css";

const initialState: ProjectActionState = {};

type Domaine = {
  id: string;
  nom: string;
};

type Props = {
  domaines: Domaine[];
};

type TypeMedia = "IMAGE" | "VIDEO" | "PDF";

const LIMITES = {
  IMAGE: 5 * 1024 * 1024,
  PDF: 10 * 1024 * 1024,
  VIDEO: 25 * 1024 * 1024,
};

const TAILLE_TOTALE_MAX = 50 * 1024 * 1024;
const NOMBRE_FICHIERS_MAX = 5;

function determinerTypeMedia(type: string): TypeMedia | null {
  if (
    ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(type)
  ) {
    return "IMAGE";
  }

  if (["video/mp4", "video/webm"].includes(type)) {
    return "VIDEO";
  }

  if (type === "application/pdf") {
    return "PDF";
  }

  return null;
}

function validerFichiers(fichiers: File[]): string | null {
  if (fichiers.length > NOMBRE_FICHIERS_MAX) {
    return "Tu peux ajouter 5 fichiers maximum.";
  }

  let tailleTotale = 0;

  for (const fichier of fichiers) {
    const type = determinerTypeMedia(fichier.type);

    if (!type) {
      return `Le format de "${fichier.name}" n'est pas autorisé.`;
    }

    if (fichier.size > LIMITES[type]) {
      const limiteMo = LIMITES[type] / (1024 * 1024);
      return `"${fichier.name}" dépasse la limite de ${limiteMo} Mo.`;
    }

    tailleTotale += fichier.size;
  }

  if (tailleTotale > TAILLE_TOTALE_MAX) {
    return "La taille totale des fichiers ne doit pas dépasser 50 Mo.";
  }

  return null;
}

export default function FormulaireSoumission({ domaines }: Props) {
  const [state, formAction, pending] = useActionState(
    submitProject,
    initialState,
  );

  const fichiersRef = useRef<HTMLInputElement>(null);
  const uploadLanceRef = useRef<string | null>(null);

  const [erreurFichiers, setErreurFichiers] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadPending, setUploadPending] = useState(false);

  const currentYear = new Date().getFullYear();

  // Envoyer les fichiers une fois le projet créé.
  useEffect(() => {
    const projectId = state.projectId;

    if (!projectId || uploadLanceRef.current === projectId) {
      return;
    }

    uploadLanceRef.current = projectId;

    const fichiers = Array.from(fichiersRef.current?.files ?? []);

    if (fichiers.length === 0) {
      return;
    }

    let annule = false;

    async function envoyerFichiers() {
      setUploadPending(true);
      setUploadMessage("Préparation de l'envoi des fichiers…");

      try {
        for (let index = 0; index < fichiers.length; index++) {
          const fichier = fichiers[index];
          const mediaType = determinerTypeMedia(fichier.type);

          if (!mediaType) {
            throw new Error(`Format non autorisé : ${fichier.name}`);
          }

          const nomFichier = fichier.name
            .replace(/[^a-zA-Z0-9._-]/g, "_")
            .replace(/\.\.+/g, ".");

          await upload(
            `projets/${projectId}/${nomFichier}`,
            fichier,
            {
              access: "public",
              handleUploadUrl: "/api/projets/upload",
              clientPayload: JSON.stringify({
                projectId,
                mediaType,
              }),
              onUploadProgress(event) {
                if (!annule) {
                  setUploadMessage(
                    `Envoi du fichier ${index + 1}/${fichiers.length} : ${Math.round(event.percentage)} %`,
                  );
                }
              },
            },
          );
        }

        if (!annule) {
          setUploadMessage("Tous les fichiers ont été envoyés !");
        }
      } catch (erreur) {
        if (!annule) {
          setUploadMessage(
            erreur instanceof Error
              ? `Erreur lors de l'envoi : ${erreur.message}`
              : "Une erreur est survenue pendant l'envoi.",
          );
        }
      } finally {
        if (!annule) {
          setUploadPending(false);
        }
      }
    }

    void envoyerFichiers();

    return () => {
      annule = true;
    };
  }, [state.projectId]);

  function verifierFichiers(event: React.FormEvent<HTMLFormElement>) {
    const fichiers = Array.from(fichiersRef.current?.files ?? []);
    const erreur = validerFichiers(fichiers);

    if (erreur) {
      event.preventDefault();
      setErreurFichiers(erreur);
      return;
    }

    setErreurFichiers("");
  }

  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>Soumettre un projet</h1>
          <p className={styles.description}>
            Partage ton travail avec la communauté MMI et recueille des retours.
            Les champs marqués d'un * sont obligatoires.
          </p>
        </header>

        <form
          action={formAction}
          onSubmit={verifierFichiers}
          className={styles.form}
        >
          <div className={styles.field}>
            <label htmlFor="title" className={styles.label}>
              Titre *
            </label>
            <input
              id="title"
              name="title"
              required
              maxLength={100}
              placeholder="Le nom de ton projet"
              aria-invalid={Boolean(state.errors?.title)}
              className={styles.input}
            />
            {state.errors?.title && (
              <p className={styles.error}>{state.errors.title}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="description" className={styles.label}>
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              required
              minLength={20}
              maxLength={500}
              rows={5}
              placeholder="De quoi s'agit-il ? Quels outils as-tu utilisés ?"
              aria-invalid={Boolean(state.errors?.description)}
              className={styles.input}
              style={{ height: "auto", padding: "0.75rem 1rem" }}
            />
            {state.errors?.description && (
              <p className={styles.error}>{state.errors.description}</p>
            )}
            <p className={styles.help}>500 caractères maximum.</p>
          </div>

          <div className={styles.fieldsRow}>
            <div className={styles.field}>
              <label htmlFor="year" className={styles.label}>
                Année *
              </label>
              <input
                id="year"
                name="year"
                type="number"
                required
                min={2000}
                max={currentYear + 1}
                defaultValue={currentYear}
                aria-invalid={Boolean(state.errors?.year)}
                className={styles.input}
              />
              {state.errors?.year && (
                <p className={styles.error}>{state.errors.year}</p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="domain" className={styles.label}>
                Matière / domaine MMI *
              </label>
              <select
                id="domain"
                name="domain"
                required
                defaultValue=""
                aria-invalid={Boolean(state.errors?.domain)}
                className={styles.select}
              >
                <option value="" disabled>
                  Choisir une matière
                </option>

                {domaines.map((domaine) => (
                  <option key={domaine.id} value={domaine.id}>
                    {domaine.nom}
                  </option>
                ))}
              </select>

              {state.errors?.domain && (
                <p className={styles.error}>{state.errors.domain}</p>
              )}

              {domaines.length === 0 && (
                <p className={styles.help}>
                  Aucune matière n'est encore disponible.
                </p>
              )}
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="medias" className={styles.label}>
              Images, vidéos et documents
            </label>
            <input
              ref={fichiersRef}
              id="medias"
              name="medias"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf"
              className={styles.input}
              onChange={() => setErreurFichiers("")}
            />
            <p className={styles.help}>
              5 fichiers maximum : images (5 Mo), PDF (10 Mo), vidéos (25 Mo).
              50 Mo maximum au total. Formats acceptés : JPG, PNG, WebP, GIF,
              MP4, WebM et PDF.
            </p>
            {erreurFichiers && (
              <p className={styles.error}>{erreurFichiers}</p>
            )}
          </div>

          <div className={styles.field}>
            <label className="flex items-center gap-3 text-sm">
              <input
                name="commentsEnabled"
                type="checkbox"
                className="size-4"
                aria-invalid={Boolean(state.errors?.commentsEnabled)}
              />
              Autoriser les commentaires sur ce projet
            </label>

            {state.errors?.commentsEnabled && (
              <p className={styles.error}>
                {state.errors.commentsEnabled}
              </p>
            )}
          </div>

          {state.message && (
            <p className={styles.help} role="status">
              {state.message}
            </p>
          )}

          {uploadMessage && (
            <p className={styles.help} role="status">
              {uploadMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={pending || uploadPending || domaines.length === 0}
            className={styles.button}
          >
            {pending
              ? "Création du projet…"
              : uploadPending
                ? "Envoi des fichiers…"
                : "Publier le projet"}
          </button>
        </form>
      </section>
    </main>
  );
}
