
import Link from "next/link";
import { headers } from "next/headers";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import DeconnexionButton from "@/app/(membre)/profil/DeconnexionButton";

const liens = [{ href: "/", label: "Accueil" }];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-background/90 backdrop-blur dark:border-white/10">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="text-lg font-bold tracking-tight">
          MMI Projets
        </Link>

        <nav className="flex items-center gap-6 text-sm font-medium">
          {liens.map((lien) => (
            <Link
              key={lien.href}
              href={lien.href}
              className="opacity-70 transition-opacity hover:opacity-100"
            >
              {lien.label}
            </Link>
          ))}

          <Suspense
            fallback={
              <span className="rounded-full bg-foreground px-4 py-2 text-background">
                Connexion
              </span>
            }
          >
            <MenuUtilisateur />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}

async function MenuUtilisateur() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const utilisateur = session?.user?.id
    ? await db.utilisateur.findUnique({
        where: { id: session.user.id },
        select: { prenom: true },
      })
    : null;

  const liensConnecte = utilisateur
    ? [{ href: "/soumettre", label: "Soumettre un projet" }]
    : [];

  return (
    <>
      {liensConnecte.map((lien) => (
        <Link
          key={lien.href}
          href={lien.href}
          className="opacity-70 transition-opacity hover:opacity-100"
        >
          {lien.label}
        </Link>
      ))}

      <div className="group relative">
        <button
          type="button"
          className="rounded-full bg-foreground px-4 py-2 text-background transition-opacity hover:opacity-80"
          aria-haspopup="true"
        >
          {utilisateur ? utilisateur.prenom : "Connexion"}
        </button>

        <div className="invisible absolute right-0 top-full z-50 min-w-40 translate-y-2 rounded-lg border border-black/10 bg-background p-2 opacity-0 shadow-lg transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
          {utilisateur ? (
            <>
              <Link
                href="/profil"
                className="block rounded-md px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10"
              >
                Mon profil
              </Link>

              <div className="px-3 py-2">
                <DeconnexionButton />
              </div>
            </>
          ) : (
            <>
              <Link
                href="/connexion"
                className="block rounded-md px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10"
              >
                Se connecter
              </Link>
              <Link
                href="/inscription"
                className="block rounded-md px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10"
              >
                Inscription
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
