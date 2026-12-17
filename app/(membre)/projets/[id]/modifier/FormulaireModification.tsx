
"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import {
  modifierProjet,
  supprimerMedia,
  supprimerProjet,
} from "./actions";
import type { ProjectActionState } from "@/lib/schemas";

const initialState: ProjectActionState = {};

type Domaine = {
  id: string;
  nom: string;
};

type Media = {
  id: string;
  url: string;
  type: "IMAGE" | "VIDEO" | "PDF";
};

type Projet = {
  id: string;
  titre: string;
  description: string;
  annee: number;
  commentairesActifs: boolean;
  domaine: Domaine;
  medias: Media[];
};

type Props = {
  projet: Projet;
  domaines: Domaine[];
};

type TypeMedia = "IMAGE" | "VIDEO" | "PDF";

const LIMITES = {
  IMAGE: 5 * 1024 * 1024,
  PDF: 10 * 1024 * 1024,
  VIDEO: 25 * 1024 * 1024,
};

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

function validerFichiers(
  fichiers: File[],
  nombreMediasExistants: number,
): string | null {
  if (nombreMediasExistants + fichiers.length > NOMBRE_FICHIERS_MAX) {
    return `Tu peux avoir ${NOMBRE_FICHIERS_MAX} fichiers maximum par projet.`;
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

  if (tailleTotale > 50 * 1024 * 1024) {
    return "La taille totale des nouveaux fichiers ne doit pas dépasser 50 Mo.";
  }

  return null;
}

export default function FormulaireModification({
  projet,
  domaines,
}: Props) {
  const router = useRouter();

  const [state, formAction, pending] = useActionState(
    modifierProjet,
    initialState,
  );

  const fichiersRef = useRef<HTMLInputElement>(null);
  const uploadLanceRef = useRef<string | null>(null);

  const [erreurFichiers, setErreurFichiers] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadPending, setUploadPending] = useState(false);

  const [mediaEnSuppression, setMediaEnSuppression] = useState<string | null>(
    null,
  );
  const [messageSuppression, setMessageSuppression] = useState("");

  const [suppressionProjetPending, setSuppressionProjetPending] =
    useState(false);
  const [messageSuppressionProjet, setMessageSuppressionProjet] =
    useState("");

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const projectId = state.projectId;

    if (!projectId || uploadLanceRef.current === projectId) {
      return;
    }

    const fichiers = Array.from(fichiersRef.current?.files ?? []);

    if (fichiers.length === 0) {
      uploadLanceRef.current = projectId;
      return;
    }

    uploadLanceRef.current = projectId;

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

          if (fichiersRef.current) {
            fichiersRef.current.value = "";
          }

          router.refresh();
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
  }, [state.projectId, router]);

  function verifierFichiers(event: React.FormEvent<HTMLFormElement>) {
    const fichiers = Array.from(fichiersRef.current?.files ?? []);

    const erreur = validerFichiers(fichiers, projet.medias.length);

    if (erreur) {
      event.preventDefault();
      setErreurFichiers(erreur);
      return;
    }

    setErreurFichiers("");
  }

  async function gererSuppression(media: Media) {
    const confirmation = window.confirm(
      "Veux-tu vraiment supprimer ce média ?",
    );

    if (!confirmation) {
      return;
    }

    setMediaEnSuppression(media.id);
    setMessageSuppression("");

    const resultat = await supprimerMedia(media.id, projet.id);

    setMessageSuppression(resultat.message);
    setMediaEnSuppression(null);

    if (resultat.success) {
      router.refresh();
    }
  }

  async function gererSuppressionProjet() {
    const confirmation = window.confirm(
      "Attention ! Veux-tu vraiment supprimer définitivement ce projet ? Cette action est irréversible.",
    );

    if (!confirmation) {
      return;
    }

    setSuppressionProjetPending(true);
    setMessageSuppressionProjet("");

    try {
      const resultat = await supprimerProjet(projet.id);

      if (resultat.success) {
        router.push("/profil");
        router.refresh();
        return;
      }

      setMessageSuppressionProjet(resultat.message);
    } catch (erreur) {
      console.error("Erreur lors de la suppression du projet :", erreur);
      setMessageSuppressionProjet(
        "Une erreur est survenue pendant la suppression.",
      );
    }

    setSuppressionProjetPending(false);
  }

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <header className="space-y-3">
        <a
          href={`/projets/${projet.id}`}
          className="text-sm underline opacity-70 hover:opacity-100"
        >
          ← Retour au projet
        </a>

        <h1 className="text-3xl font-bold">
          Modifier mon projet
        </h1>

        <p className="opacity-70">
          Modifie les informations de ton projet et gère ses médias.
        </p>
      </header>

      <form
        action={formAction}
        onSubmit={verifierFichiers}
        className="space-y-6 rounded-2xl border border-black/10 p-6 dark:border-white/10"
      >
        <input
          type="hidden"
          name="projectId"
          value={projet.id}
        />

        <div className="space-y-2">
          <label htmlFor="title" className="block font-medium">
            Titre du projet *
          </label>

          <input
            id="title"
            name="title"
            type="text"
            required
            minLength={3}
            maxLength={100}
            defaultValue={projet.titre}
            className="w-full rounded-lg border border-black/20 bg-transparent p-3 dark:border-white/20"
          />

          {state.errors?.title && (
            <p className="text-sm text-red-600">
              {state.errors.title[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="block font-medium">
            Description *
          </label>

          <textarea
            id="description"
            name="description"
            required
            minLength={20}
            maxLength={500}
            rows={5}
            defaultValue={projet.description}
            className="w-full rounded-lg border border-black/20 bg-transparent p-3 dark:border-white/20"
          />

          {state.errors?.description && (
            <p className="text-sm text-red-600">
              {state.errors.description[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="year" className="block font-medium">
            Année de réalisation *
          </label>

          <input
            id="year"
            name="year"
            type="number"
            required
            min={2000}
            max={currentYear + 1}
            defaultValue={projet.annee}
            className="w-full rounded-lg border border-black/20 bg-transparent p-3 dark:border-white/20"
          />

          {state.errors?.year && (
            <p className="text-sm text-red-600">
              {state.errors.year[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="domain" className="block font-medium">
            Domaine *
          </label>

          <select
            id="domain"
            name="domain"
            required
            defaultValue={projet.domaine.id}
            className="w-full rounded-lg border border-black/20 bg-transparent p-3 dark:border-white/20"
          >
            <option value="">Choisir un domaine</option>

            {domaines.map((domaine) => (
              <option key={domaine.id} value={domaine.id}>
                {domaine.nom}
              </option>
            ))}
          </select>

          {state.errors?.domain && (
            <p className="text-sm text-red-600">
              {state.errors.domain[0]}
            </p>
          )}
        </div>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            name="commentsEnabled"
            defaultChecked={projet.commentairesActifs}
            className="h-4 w-4"
          />
          <span>Autoriser les commentaires sur ce projet</span>
        </label>

        <div className="space-y-4 border-t border-black/10 pt-6 dark:border-white/10">
          <h2 className="text-xl font-semibold">
            Médias actuels
          </h2>

          {projet.medias.length === 0 ? (
            <p className="text-sm opacity-70">
              Aucun média pour le moment.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {projet.medias.map((media) => (
                <article
                  key={media.id}
                  className="space-y-3 rounded-xl border border-black/10 p-3 dark:border-white/10"
                >
                  {media.type === "IMAGE" && (
                    <a
                      href={media.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={media.url}
                        alt={`Média du projet ${projet.titre}`}
                        className="max-h-56 w-full rounded-lg object-contain"
                      />
                    </a>
                  )}

                  {media.type === "VIDEO" && (
                    <video
                      src={media.url}
                      controls
                      preload="metadata"
                      className="w-full rounded-lg"
                    />
                  )}

                  {media.type === "PDF" && (
                    <a
                      href={media.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-lg border border-black/10 p-5 text-center underline dark:border-white/10"
                    >
                      <span className="font-medium">
                        Ouvrir le PDF ↗
                      </span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => gererSuppression(media)}
                    disabled={mediaEnSuppression === media.id}
                    className="rounded-lg border border-red-500 px-4 py-2 text-sm text-red-600 hover:bg-red-500/10 disabled:opacity-50"
                  >
                    {mediaEnSuppression === media.id
                      ? "Suppression…"
                      : "Supprimer ce média"}
                  </button>
                </article>
              ))}
            </div>
          )}

          {messageSuppression && (
            <p className="text-sm" role="status">
              {messageSuppression}
            </p>
          )}
        </div>

        <div className="space-y-3 border-t border-black/10 pt-6 dark:border-white/10">
          <h2 className="text-xl font-semibold">
            Ajouter des médias
          </h2>

          <p className="text-sm opacity-70">
            Images : JPG, PNG, WebP ou GIF (5 Mo maximum).
            Vidéos : MP4 ou WebM (25 Mo maximum).
            PDF : 10 Mo maximum. 5 fichiers maximum par projet.
          </p>

          <input
            ref={fichiersRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf"
            className="block w-full text-sm"
          />

          {erreurFichiers && (
            <p className="text-sm text-red-600" role="alert">
              {erreurFichiers}
            </p>
          )}

          {uploadMessage && (
            <p className="text-sm" role="status">
              {uploadMessage}
            </p>
          )}
        </div>

        {state.message && (
          <p
            className="rounded-lg bg-black/5 p-3 text-sm dark:bg-white/10"
            role="status"
          >
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || uploadPending || suppressionProjetPending}
          className="w-full rounded-lg bg-foreground px-6 py-3 font-medium text-background transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending
            ? "Enregistrement…"
            : uploadPending
              ? "Envoi des médias…"
              : "Enregistrer les modifications"}
        </button>

        <div className="border-t border-red-500/30 pt-6">
          <h2 className="mb-2 text-lg font-semibold text-red-600">
            Zone dangereuse
          </h2>

          <p className="mb-4 text-sm opacity-70">
            La suppression du projet est définitive. Les médias,
            commentaires et favoris associés seront également supprimés.
          </p>

          {messageSuppressionProjet && (
            <p className="mb-3 text-sm text-red-600" role="alert">
              {messageSuppressionProjet}
            </p>
          )}

          <button
            type="button"
            onClick={gererSuppressionProjet}
            disabled={
              suppressionProjetPending || uploadPending || pending
            }
            className="rounded-lg border border-red-500 px-5 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
          >
            {suppressionProjetPending
              ? "Suppression en cours…"
              : "Supprimer définitivement mon projet"}
          </button>
        </div>
      </form>
    </main>
  );
}
