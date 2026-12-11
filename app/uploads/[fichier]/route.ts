import { readFile } from "node:fs/promises";
import path from "node:path";
import { DOSSIER_UPLOADS, NOM_FICHIER_VALIDE, TYPES_CONTENU } from "@/lib/uploads";

// Sert les photos et bannières envoyées par les utilisateurs
export async function GET(_req: Request, ctx: RouteContext<"/uploads/[fichier]">) {
  const { fichier } = await ctx.params;

  // Le nom est vérifié strictement : impossible de sortir du dossier uploads
  if (!NOM_FICHIER_VALIDE.test(fichier)) {
    return new Response("Introuvable", { status: 404 });
  }

  try {
    const contenu = await readFile(path.join(DOSSIER_UPLOADS, fichier));
    const extension = fichier.split(".").pop()!;
    return new Response(contenu, {
      headers: {
        "Content-Type": TYPES_CONTENU[extension],
        // Chaque envoi crée un nouveau nom : le fichier ne change jamais
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Introuvable", { status: 404 });
  }
}
