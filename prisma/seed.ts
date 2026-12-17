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
  
  // ----- Référentiels : les 33 sites proposant le BUT MMI -----

  const listeIuts = [
    { nom: "IUT 1 Grenoble", ville: "Saint-Martin-d'Hères" },
    { nom: "IUT de Chambéry", ville: "Le Bourget-du-Lac" },
    { nom: "IUT Clermont Auvergne - Site de Vichy", ville: "Vichy" },
    { nom: "IUT Clermont Auvergne - Site du Puy", ville: "Le Puy-en-Velay" },
    { nom: "IUT de Dijon", ville: "Dijon" },
    { nom: "IUT Nord Franche-Comté - Site de Montbéliard", ville: "Montbéliard" },
    { nom: "IUT de Lannion", ville: "Lannion" },
    { nom: "IUT de Blois", ville: "Blois" },
    { nom: "IUT de Corte", ville: "Corte" },
    { nom: "IUT Nancy-Charlemagne", ville: "Nancy" },
    { nom: "IUT de Mulhouse", ville: "Mulhouse" },
    { nom: "IUT de Haguenau", ville: "Haguenau" },
    { nom: "IUT de Troyes", ville: "Troyes" },
    { nom: "IUT de Saint-Dié", ville: "Saint-Dié-des-Vosges" },
    { nom: "IUT de la Guadeloupe - Campus de Saint-Claude", ville: "Saint-Claude" },
    { nom: "IUT de Lens", ville: "Lens" },
    { nom: "IUT de Bobigny", ville: "Bobigny" },
    { nom: "IUT de Marne-la-Vallée", ville: "Champs-sur-Marne" },
    { nom: "IUT de Cergy-Pontoise - Site de Sarcelles", ville: "Sarcelles" },
    { nom: "IUT de Vélizy", ville: "Vélizy-Villacoublay" },
    { nom: "IUT de Sénart/Fontainebleau - Site Sénart", ville: "Lieusaint" },
    { nom: "IUT de Marne-la-Vallée - Antenne de Meaux", ville: "Meaux" },
    { nom: "IUT de Rouen - Site d'Elbeuf", ville: "Elbeuf" },
    { nom: "IUT Grand Ouest Normandie - Site de Saint-Lô", ville: "Saint-Lô" },
    { nom: "IUT Bordeaux Montaigne", ville: "Bordeaux" },
    { nom: "IUT d'Angoulême", ville: "Angoulême" },
    { nom: "IUT du Limousin - Site de Limoges", ville: "Limoges" },
    { nom: "IUT de Béziers", ville: "Béziers" },
    { nom: "IUT de Toulouse - Antenne de Castres", ville: "Castres" },
    { nom: "IUT de Tarbes", ville: "Tarbes" },
    { nom: "IUT de Laval", ville: "Laval" },
    { nom: "IUT d'Aix-Marseille - Site d'Arles", ville: "Arles" },
    { nom: "IUT de Toulon - Antenne de Toulon", ville: "Toulon" },
  ];

  const iuts = await Promise.all(
    listeIuts.map((iut) => prisma.iut.create({ data: iut })),
  );

  const dijon = iuts.find((iut) => iut.ville === "Dijon")!;
  const castres = iuts.find((iut) => iut.ville === "Castres")!;
  const grenoble = iuts.find((iut) => iut.ville === "Saint-Martin-d'Hères")!;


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
      iutId: castres.id,
    },
  });
  const ines = await prisma.utilisateur.create({
    data: {
      email: "ines@exemple.fr",
      motDePasseHash,
      nom: "Petit",
      prenom: "Inès",
      verifie: false,
      iutId: grenoble.id,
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