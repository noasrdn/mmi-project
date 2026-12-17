import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import CarteProjet from "@/components/CarteProjet";
import IconesReseaux from "@/components/IconesReseaux";
import {
  getFavoris,
  getProjetsParAuteur,
  getUtilisateurConnecte,
  type Utilisateur,
  type Projet,
} from "@/lib/data";
import ModifierProfil from "./ModifierProfil";
import DeconnexionButton from "./DeconnexionButton";

export default function PageProfil() {
  return (
    <main className="flex-1">
      {/* Suspense : l'utilisateur viendra de la session (cookies) en S5 */}
      <Suspense fallback={<p className="p-12 text-center">Chargement du profil…</p>}>
        <Profil />
      </Suspense>
    </main>
  );
}

async function Profil() {
  const utilisateur = await getUtilisateurConnecte();
  if (!utilisateur) redirect("/connexion");

  const [realisations, favoris] = await Promise.all([
    getProjetsParAuteur(utilisateur.id),
    getFavoris(utilisateur.id),
  ]);

  return (
    <>
      <EnTeteProfil
        utilisateur={utilisateur}
        nbRealisations={realisations.length}
        nbFavoris={favoris.length}
      />

      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-6 py-12">
        <SectionProjets
          titre="Mes réalisations"
          projets={realisations}
          modifiable
          vide={
            <>
              <p>Tu n&apos;as encore publié aucun projet.</p>
              <Link href="/soumettre" className="rounded-full border px-5 py-2 font-medium">
                Soumettre mon premier projet
              </Link>
            </>
          }
        />

        <SectionProjets
          titre="Mes favoris"
          projets={favoris}
          vide={<p>Aucun projet en favori pour l&apos;instant.</p>}
        />
      </div>
    </>
  );
}

// ---------- Bannière, photo et infos ----------

function EnTeteProfil({
  utilisateur,
  nbRealisations,
  nbFavoris,
}: {
  utilisateur: Utilisateur;
  nbRealisations: number;
  nbFavoris: number;
}) {
  const nomComplet = `${utilisateur.prenom} ${utilisateur.nom}`;
  const membreDepuis = new Date(utilisateur.creeLe).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  return (
    <section className="border-b">
      {/* Bannière */}
      <div className="relative flex h-56 items-center justify-center border-b text-sm sm:h-72">
        {utilisateur.banniere ? (
          <Image
            src={utilisateur.banniere}
            alt=""
            fill
            priority
            className="object-cover"
          />
        ) : (
          "[Bannière]"
        )}

        {/* Réseaux sociaux : seuls les liens remplis s'affichent */}
        <div className="absolute inset-x-0 bottom-4 mx-auto flex max-w-6xl justify-end px-6">
          <IconesReseaux reseaux={utilisateur.reseaux} nomComplet={nomComplet} />
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 pb-8 sm:flex-row sm:items-end">
        {/* Photo de profil (remonte sur la bannière) */}
        <div className="relative -mt-16 flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-background bg-background text-3xl font-bold outline outline-1 sm:size-40">
          {utilisateur.photo ? (
            <Image
              src={utilisateur.photo}
              alt={`Photo de ${nomComplet}`}
              fill
              className="object-cover"
            />
          ) : (
            <span aria-label={`Initiales de ${nomComplet}`}>
              {utilisateur.prenom[0]}
              {utilisateur.nom[0]}
            </span>
          )}
        </div>

        {/* Nom et infos */}
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold">{nomComplet}</h1>
            {utilisateur.verifie && (
              <span className="rounded-full border px-3 py-1 text-xs font-medium">
                ✓ Étudiant vérifié
              </span>
            )}
          </div>
          {utilisateur.bio && <p className="max-w-xl">{utilisateur.bio}</p>}
          <p>
            {utilisateur.iut.nom} · {utilisateur.iut.ville}
          </p>
          <p className="text-sm opacity-70">
            {utilisateur.email} · Membre depuis {membreDepuis}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <ModifierProfil utilisateur={utilisateur} />
          <Link
            href="/soumettre"
            className="rounded-full border px-5 py-2 text-sm font-medium"
          >
            + Nouveau projet
          </Link>
          <div className="flex flex-wrap gap-3">
          <ModifierProfil utilisateur={utilisateur} />
          <Link
          href="/soumettre"
          className="rounded-full border px-5 py-2 text-sm font-medium"
          >
    + Nouveau projet
  </Link>

  <DeconnexionButton />
</div>
        </div>
      </div>

      {/* Statistiques */}
      <dl className="mx-auto flex max-w-6xl gap-10 px-6 pb-8">
        <div>
          <dt className="text-sm opacity-70">Réalisations</dt>
          <dd className="text-2xl font-bold">{nbRealisations}</dd>
        </div>
        <div>
          <dt className="text-sm opacity-70">Favoris</dt>
          <dd className="text-2xl font-bold">{nbFavoris}</dd>
        </div>
      </dl>
    </section>
  );
}

// ---------- Grille de projets ----------

function SectionProjets({
  titre,
  projets,
  modifiable = false,
  vide,
}: {
  titre: string;
  projets: Projet[];
  modifiable?: boolean;
  vide: ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-6 text-2xl font-bold">
        {titre} <span className="font-normal opacity-60">({projets.length})</span>
      </h2>

      {projets.length === 0 ? (
        <div className="flex flex-col items-center gap-4 border p-12 text-center">
          {vide}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projets.map((projet) => (
            <li key={projet.id}>
              <CarteProjet
                projet={projet}
                actions={
                  modifiable && (
                    <Link
                      href={`/projets/${projet.id}/modifier`}
                      className="rounded-full border px-4 py-1.5 text-sm font-medium"
                    >
                      Modifier
                    </Link>
                  )
                }
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
