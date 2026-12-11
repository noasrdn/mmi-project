import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Les fichiers envoyés sont rangés hors de public/ (qui n'est lu qu'au build)
// et servis par la route app/uploads/[fichier].
export const DOSSIER_UPLOADS = path.join(process.cwd(), "uploads");
export const NOM_FICHIER_VALIDE = /^[a-z]+-[0-9a-f-]{36}\.(jpg|png|webp|gif)$/;

export const TYPES_CONTENU: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

// Reconnaît le format à partir des premiers octets du fichier
// (le type annoncé par le navigateur peut être falsifié).
function detecterExtension(octets: Uint8Array): string | null {
  const debut = (...valeurs: number[]) => valeurs.every((v, i) => octets[i] === v);
  if (debut(0xff, 0xd8, 0xff)) return "jpg";
  if (debut(0x89, 0x50, 0x4e, 0x47)) return "png";
  if (debut(0x47, 0x49, 0x46, 0x38)) return "gif";
  if (
    debut(0x52, 0x49, 0x46, 0x46) &&
    String.fromCharCode(...octets.slice(8, 12)) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

// Enregistre l'image et renvoie son URL publique, ou null si le format est refusé.
export async function enregistrerImage(
  fichier: File,
  prefixe: "photo" | "banniere",
): Promise<string | null> {
  const octets = new Uint8Array(await fichier.arrayBuffer());
  const extension = detecterExtension(octets);
  if (!extension) return null;

  const nom = `${prefixe}-${randomUUID()}.${extension}`;
  await mkdir(DOSSIER_UPLOADS, { recursive: true });
  await writeFile(path.join(DOSSIER_UPLOADS, nom), octets);
  return `/uploads/${nom}`;
}

// Supprime une ancienne image envoyée (ignore les URL externes)
export async function supprimerImage(url: string | null | undefined) {
  const nom = url?.startsWith("/uploads/") ? url.slice("/uploads/".length) : null;
  if (!nom || !NOM_FICHIER_VALIDE.test(nom)) return;
  await unlink(path.join(DOSSIER_UPLOADS, nom)).catch(() => {});
}
