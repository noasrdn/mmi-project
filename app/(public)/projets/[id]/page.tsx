
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProjet } from "@/lib/data";

type Props = {
  params: Promise<{ id: string }>;
};

export default function ProjetPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-12 text-center">Chargement du projet…</p>}>
      <DetailProjet params={params} />
    </Suspense>
  );
}

async function DetailProjet({ params }: Props) {
  const { id } = await params;
  const projet = await getProjet(id);

  if (!projet) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-12">
      <header className="space-y-4">
        <h1 className="text-4xl font-bold">{projet.titre}</h1>
        <p className="whitespace-pre-wrap text-lg">{projet.description}</p>

        <div className="flex flex-wrap gap-4 text-sm opacity-70">
          <span>Année : {projet.annee}</span>
          <span>Domaine : {projet.domaine.nom}</span>
          <span>
            Auteur : {projet.auteur.prenom} {projet.auteur.nom}
          </span>
        </div>
      </header>

      {projet.medias.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold">Médias du projet</h2>

          <div className="grid gap-6">
            {projet.medias.map((media) => (
              <article key={media.id} className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
                {media.type === "IMAGE" && (
                  <a href={media.url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={media.url}
                      alt={`Illustration du projet ${projet.titre}`}
                      className="h-auto max-h-[600px] w-full object-contain"
                    />
                  </a>
                )}

                {media.type === "VIDEO" && (
                  <video
                    src={media.url}
                    controls
                    preload="metadata"
                    className="w-full"
                  >
                    Ton navigateur ne prend pas en charge la lecture vidéo.
                  </video>
                )}

                {media.type === "PDF" && (
                  <div className="flex items-center justify-between gap-4 p-5">
                    <span className="font-medium">Document PDF</span>
                    <a
                      href={media.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-foreground px-4 py-2 text-sm text-background hover:opacity-80"
                    >
                      Ouvrir le PDF ↗
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
