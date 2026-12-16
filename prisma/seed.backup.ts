// Jeu de données de test. Lancement : npx prisma db seed
// Comptes de test (mot de passe : motdepasse123) :
//   admin@exemple.fr · camille@exemple.fr · lucas@exemple.fr · ines@exemple.fr

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../app/generated/prisma/client";

// Prisma 7 : un adaptateur de pilote est obligatoire
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Sécurité : on ne remplit pas une base qui contient déjà des données.
  // Pour repartir de zéro : npx prisma migrate reset
  if ((await prisma.utilisateur.count()) > 0) {
    console.log("La base contient déjà des données : seed ignoré.");
    return;
  }

  const motDePasseHash = await bcrypt.hash("motdepasse123", 10);

  // ----- Référentiels -----
  const [dijon, toulouse, lyon] = await Promise.all([
    prisma.iut.create({ data: { nom: "IUT de Dijon", ville: "Dijon" } }),
    prisma.iut.create({ data: { nom: "IUT de Toulouse", ville: "Toulouse" } }),
    prisma.iut.create({ data: { nom: "IUT Lyon 1", ville: "Lyon" } }),
  ]);

  const noms = [
    "Design graphique",
    "Développement web",
    "Audiovisuel",
    "Communication",
    "Autre",
  ];
  const [design, web, audiovisuel, communication] = await Promise.all(
    noms.map((nom) => prisma.domaine.create({ data: { nom } })),
  );

  // ----- Utilisateurs (1 admin, 2 étudiants vérifiés, 1 non vérifié) -----
  const admin = await prisma.utilisateur.create({
    data: {
      email: "admin@exemple.fr",
      motDePasseHash,
      nom: "Admin",
      prenom: "Équipe",
      role: "ADMIN",
      verifie: true,
      iutId: dijon.id,
    },
  });
  const camille = await prisma.utilisateur.create({
    data: {
      email: "camille@exemple.fr",
      motDePasseHash,
      nom: "Martin",
      prenom: "Camille",
      verifie: true,
      iutId: dijon.id,
    },
  });
  const lucas = await prisma.utilisateur.create({
    data: {
      email: "lucas@exemple.fr",
      motDePasseHash,
      nom: "Bernard",
      prenom: "Lucas",
      verifie: true,
      iutId: toulouse.id,
    },
  });
  const ines = await prisma.utilisateur.create({
    data: {
      email: "ines@exemple.fr",
      motDePasseHash,
      nom: "Petit",
      prenom: "Inès",
      verifie: false,
      iutId: lyon.id,
    },
  });

  // ----- Projets -----
  const solaire = await prisma.projet.create({
    data: {
      slug: "systeme-solaire-3d",
      titre: "Système solaire en 3D",
      description:
        "Visite interactive du système solaire avec Three.js : orbites animées, textures des planètes et fiches d'information au clic.",
      annee: 2026,
      lienDemo: "https://exemple.fr/solaire",
      lienCode: "https://github.com/exemple/solaire",
      projetDuMois: true,
      auteurId: camille.id,
      domaineId: web.id,
      medias: {
        create: [
          { url: "/medias/solaire-1.jpg", type: "IMAGE", ordre: 0 },
          { url: "/medias/solaire-2.mp4", type: "VIDEO", ordre: 1 },
        ],
      },
    },
  });

  const borne = await prisma.projet.create({
    data: {
      slug: "borne-interactive-musee",
      titre: "Borne interactive de musée",
      description:
        "Borne à deux écrans pour un musée fictif, autour d'une œuvre majeure : parcours de visite, contenus audio et anecdotes.",
      annee: 2026,
      lienDemo: "https://exemple.fr/borne",
      auteurId: lucas.id,
      domaineId: design.id,
      medias: { create: [{ url: "/medias/borne-1.jpg", type: "IMAGE" }] },
    },
  });

  const clip = await prisma.projet.create({
    data: {
      slug: "clip-complexe-nautique",
      titre: "Clip d'ouverture d'un complexe nautique",
      description:
        "Clip promotionnel pour l'ouverture d'un complexe nautique : tournage, montage et étalonnage.",
      annee: 2025,
      commentairesActifs: false, // teste le cas « commentaires désactivés »
      auteurId: ines.id,
      domaineId: audiovisuel.id,
      medias: { create: [{ url: "/medias/clip-1.mp4", type: "VIDEO" }] },
    },
  });

  const affiche = await prisma.projet.create({
    data: {
      slug: "affiche-festival",
      titre: "Affiche de festival",
      description:
        "Série d'affiches pour un festival de musique : recherche typographique, déclinaisons print et réseaux sociaux.",
      annee: 2025,
      auteurId: camille.id,
      domaineId: design.id,
      medias: { create: [{ url: "/medias/affiche-1.jpg", type: "IMAGE" }] },
    },
  });

  await prisma.projet.create({
    data: {
      slug: "plan-de-communication",
      titre: "Plan de communication d'une association",
      description:
        "Stratégie de communication complète pour une association locale : cibles, canaux, calendrier éditorial et charte.",
      annee: 2024,
      auteurId: lucas.id,
      domaineId: communication.id,
    }, // sans média : teste l'affichage d'un projet vide
  });

  // ----- Commentaires, favoris, messages -----
  await prisma.commentaire.createMany({
    data: [
      {
        contenu: "Les orbites sont superbes, bravo !",
        auteurId: lucas.id,
        projetId: solaire.id,
      },
      {
        contenu: "Super idée, j'aimerais voir le code du rendu des anneaux.",
        auteurId: ines.id,
        projetId: solaire.id,
      },
      {
        contenu: "Très bon parcours de visite, les contenus audio sont clairs.",
        auteurId: camille.id,
        projetId: borne.id,
      },
    ],
  });

  await prisma.favori.createMany({
    data: [
      { utilisateurId: camille.id, projetId: borne.id },
      { utilisateurId: camille.id, projetId: clip.id },
      { utilisateurId: lucas.id, projetId: solaire.id },
      { utilisateurId: lucas.id, projetId: affiche.id },
      { utilisateurId: ines.id, projetId: solaire.id },
    ],
  });

  await prisma.messageContact.createMany({
    data: [
      {
        nom: "Sophie Durand",
        email: "sophie@exemple.fr",
        message: "Bonjour, comment faire vérifier mon compte étudiant ?",
      },
      {
        nom: "Marc Lefèvre",
        email: "marc@exemple.fr",
        message: "Super site ! Serait-il possible d'ajouter un filtre par techno ?",
      },
    ],
  });

  console.log(
    `Seed terminé : ${await prisma.projet.count()} projets, ${await prisma.utilisateur.count()} utilisateurs (dont ${admin.email}).`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());