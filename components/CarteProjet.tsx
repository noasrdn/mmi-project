import Link from "next/link";
import type { ReactNode } from "react";
import type { Projet } from "@/lib/data";

export default function CarteProjet({
  projet,
  actions,
}: {
  projet: Projet;
  actions?: ReactNode; // boutons en bas de carte (ex. « Modifier » sur le profil)
}) {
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

        {actions && <div className="mt-auto flex gap-2 pt-2">{actions}</div>}
      </div>
    </article>
  );
}
