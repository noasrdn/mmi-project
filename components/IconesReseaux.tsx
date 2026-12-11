import type { IconType } from "react-icons";
import { FaBehance, FaGithub, FaGlobe, FaInstagram, FaLinkedin } from "react-icons/fa6";
import type { Reseau } from "@/lib/reseaux";

// Nom affiché et icône de chaque réseau (partagé avec le formulaire du profil)
export const infosReseaux: Record<Reseau, { nom: string; Icone: IconType; exemple: string }> = {
  instagram: { nom: "Instagram", Icone: FaInstagram, exemple: "https://instagram.com/ton-pseudo" },
  linkedin: { nom: "LinkedIn", Icone: FaLinkedin, exemple: "https://linkedin.com/in/ton-profil" },
  github: { nom: "GitHub", Icone: FaGithub, exemple: "https://github.com/ton-pseudo" },
  behance: { nom: "Behance", Icone: FaBehance, exemple: "https://behance.net/ton-pseudo" },
  siteWeb: { nom: "Site web", Icone: FaGlobe, exemple: "https://ton-portfolio.fr" },
};

// Affiche uniquement les réseaux dont le lien est rempli
export default function IconesReseaux({
  reseaux,
  nomComplet,
}: {
  reseaux: Partial<Record<Reseau, string>>;
  nomComplet: string;
}) {
  const remplis = (Object.keys(infosReseaux) as Reseau[]).filter((r) => reseaux[r]);
  if (remplis.length === 0) return null;

  return (
    <ul className="flex gap-2" aria-label={`Réseaux de ${nomComplet}`}>
      {remplis.map((reseau) => {
        const { nom, Icone } = infosReseaux[reseau];
        return (
          <li key={reseau}>
            <a
              href={reseaux[reseau]}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${nom} de ${nomComplet} (nouvel onglet)`}
              title={nom}
              className="flex size-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:scale-110 hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Icone aria-hidden className="size-5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
