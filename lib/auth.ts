
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "@/lib/db";

export const auth = betterAuth({
  database: prismaAdapter(db, {
    provider: "postgresql",
  }),

  emailAndPassword: {
    enabled: true,
  },

  user: {
    modelName: "Utilisateur",

    fields: {
      name: "name",
      emailVerified: "verifie",
      image: "photo",
      createdAt: "creeLe",
    },

    additionalFields: {
      nom: {
        type: "string",
        required: true,
        input: true,
      },

      prenom: {
        type: "string",
        required: true,
        input: true,
      },

      iutId: {
        type: "string",
        required: true,
        input: true,
      },

      role: {
        type: "string",
        required: true,
        input: false,
        defaultValue: "ETUDIANT",
      },
    },
  },
});
