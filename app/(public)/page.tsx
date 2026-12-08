import Link from "next/link";
import { Suspense } from "react";
import { getProjets, type Projet } from "@/lib/data";

export default function Accueil({ searchParams }: PageProps<"/">) {
  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="border-b">
        <div className="mx-auto flex min-h-[28rem] max-w-6xl flex-col px-6 pt-6 pb-40">
          <form
            action="/"
            method="get"
            className="mx-auto flex w-full max-w-2xl items-center gap-3"
          >
            <input
              type="search"
              name="recherche"
              placeholder="Rechercher un projet…"
              aria-label="Rechercher un projet"
              className="h-10 flex-1 rounded-full border px-5"
            />
            <button type="submit" className="h-10 rounded-full border px-6">
              Rechercher
            </button>
          </form>

          <div className="mt-auto max-w-xl pt-24">
            <h1 className="text-4xl font-bold leading-tight">
              Les projets des étudiants MMI
            </h1>
            <p className="mt-4 text-lg leading-relaxed">
              Découvrez les réalisations des étudiants en MMI de toute la
              France : design graphique, développement web, audiovisuel,
              communication…
            </p>
          </div>
        </div>
      </section>

      {/* Grille des projets (remonte sur le hero) */}
      <section className="mx-auto -mt-28 max-w-6xl px-6 pb-24">
        <h2 className="sr-only">Projets</h2>
        <Suspense fallback={<p className="py-12">Chargement des projets…</p>}>
          <ListeProjets searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}

async function ListeProjets({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const { recherche } = await searchParams;
  const projets = await getProjets({
    recherche: typeof recherche === "string" ? recherche : undefined,
  });

  if (projets.length === 0) {
    return <p className="border bg-background p-12 text-center">Aucun projet trouvé.</p>;
  }

  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projets.map((projet) => (
        <li key={projet.id}>
          <CarteProjet projet={projet} />
        </li>
      ))}
    </ul>
  );
}

function CarteProjet({ projet }: { projet: Projet }) {
  return (
    <article className="flex h-full flex-col border bg-background">
      <Link href={`/projets/${projet.id}`} className="block">
        <div className="flex aspect-[3/2] items-center justify-center border-b text-sm">
          [Image]
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <ul className="flex flex-wrap gap-2 text-xs font-medium">
          <li className="rounded-full border px-3 py-1">{projet.domaine.nom}</li>
          <li className="rounded-full border px-3 py-1">{projet.auteur.iut.nom}</li>
        </ul>

        <h3 className="text-lg font-semibold leading-snug">
          <Link href={`/projets/${projet.id}`}>{projet.titre}</Link>
        </h3>

        <p className="line-clamp-4 text-sm leading-relaxed">
          {projet.description}
        </p>
      </div>
    </article>
  );
}
