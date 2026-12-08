import Link from "next/link";

const liens = [
  { href: "/", label: "Accueil" },
  { href: "/soumettre", label: "Soumettre un projet" },
  { href: "/profil", label: "Profil" },
];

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
          <Link
            href="/connexion"
            className="rounded-full bg-foreground px-4 py-2 text-background transition-opacity hover:opacity-80"
          >
            Connexion
          </Link>
        </nav>
      </div>
    </header>
  );
}
