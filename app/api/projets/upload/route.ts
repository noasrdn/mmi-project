
import {
  handleUpload,
  type HandleUploadBody,
} from "@vercel/blob/client";
import { head, del } from "@vercel/blob";
import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

type TypeMedia = "IMAGE" | "VIDEO" | "PDF";

type ClientPayload = {
  projectId: string;
  mediaType: TypeMedia;
};

type TokenPayload = ClientPayload & {
  userId: string;
};

const LIMITES = {
  IMAGE: 5 * 1024 * 1024,
  PDF: 10 * 1024 * 1024,
  VIDEO: 25 * 1024 * 1024,
};

const TAILLE_TOTALE_MAX = 50 * 1024 * 1024;
const NOMBRE_FICHIERS_MAX = 5;

const TYPES_AUTORISES: Record<TypeMedia, string[]> = {
  IMAGE: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  VIDEO: ["video/mp4", "video/webm"],
  PDF: ["application/pdf"],
};

function lirePayload(value: string | null | undefined): ClientPayload {
  if (!value) {
    throw new Error("Informations de transfert manquantes.");
  }

  const payload = JSON.parse(value) as ClientPayload;

  if (
    typeof payload.projectId !== "string" ||
    !["IMAGE", "VIDEO", "PDF"].includes(payload.mediaType)
  ) {
    throw new Error("Informations de transfert invalides.");
  }

  return payload;
}

function lireTokenPayload(value: string | null | undefined): TokenPayload {
  if (!value) {
    throw new Error("Informations de transfert manquantes.");
  }

  const payload = JSON.parse(value) as TokenPayload;

  if (
    typeof payload.projectId !== "string" ||
    typeof payload.userId !== "string" ||
    !["IMAGE", "VIDEO", "PDF"].includes(payload.mediaType)
  ) {
    throw new Error("Informations de transfert invalides.");
  }

  return payload;
}

function determinerTypeMedia(contentType: string): TypeMedia | null {
  if (TYPES_AUTORISES.IMAGE.includes(contentType)) return "IMAGE";
  if (TYPES_AUTORISES.VIDEO.includes(contentType)) return "VIDEO";
  if (TYPES_AUTORISES.PDF.includes(contentType)) return "PDF";

  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HandleUploadBody;

    const jsonResponse = await handleUpload({
      body,
      request,

      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const session = await auth.api.getSession({
          headers: await headers(),
        });

        if (!session?.user?.id) {
          throw new Error("Tu dois être connecté.");
        }

        // L'identifiant utilisateur vient exclusivement de la session.
        const payload = lirePayload(clientPayload);

        const projet = await db.projet.findFirst({
          where: {
            id: payload.projectId,
            auteurId: session.user.id,
          },
          include: {
            medias: true,
          },
        });

        if (!projet) {
          throw new Error("Projet introuvable ou accès refusé.");
        }

        if (projet.medias.length >= NOMBRE_FICHIERS_MAX) {
          throw new Error("Maximum 5 fichiers par projet.");
        }

        if (
          !pathname.startsWith(`projets/${payload.projectId}/`) ||
          pathname.includes("..")
        ) {
          throw new Error("Chemin de fichier invalide.");
        }

        return {
          access: "public",
          addRandomSuffix: true,
          allowedContentTypes: TYPES_AUTORISES[payload.mediaType],
          maximumSizeInBytes: LIMITES[payload.mediaType],

          // Ces informations sont ajoutées côté serveur.
          tokenPayload: JSON.stringify({
            ...payload,
            userId: session.user.id,
          }),
        };
      },

      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const payload = lireTokenPayload(tokenPayload);

        const projet = await db.projet.findFirst({
          where: {
            id: payload.projectId,
            auteurId: payload.userId,
          },
          include: {
            medias: true,
          },
        });

        if (!projet) {
          await del(blob.url);
          throw new Error("Projet introuvable.");
        }

        const type = determinerTypeMedia(blob.contentType);

        if (!type || type !== payload.mediaType) {
          await del(blob.url);
          throw new Error("Format de fichier non autorisé.");
        }

        const nouveauMedia = await head(blob.url);

        if (nouveauMedia.size > LIMITES[type]) {
          await del(blob.url);
          throw new Error("Fichier trop volumineux.");
        }

        if (projet.medias.length >= NOMBRE_FICHIERS_MAX) {
          await del(blob.url);
          throw new Error("Maximum 5 fichiers par projet.");
        }

        const mediasExistants = await Promise.all(
          projet.medias.map((media) => head(media.url)),
        );

        const poidsExistant = mediasExistants.reduce(
          (total, media) => total + media.size,
          0,
        );

        if (poidsExistant + nouveauMedia.size > TAILLE_TOTALE_MAX) {
          await del(blob.url);
          throw new Error("Le projet ne peut pas dépasser 50 Mo de médias.");
        }

        try {
          await db.media.create({
            data: {
              url: blob.url,
              type,
              ordre: projet.medias.length,
              projetId: projet.id,
            },
          });
        } catch (error) {
          await del(blob.url);
          throw error;
        }
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    console.error("Erreur upload :", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Une erreur est survenue pendant l'envoi.",
      },
      { status: 400 },
    );
  }
}
