import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  // Prisma 7 : un adaptateur de pilote est obligatoire
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
  return new PrismaClient({ adapter, log: ["warn", "error"] });
}

export const db = globalForPrisma.prisma ?? createClient();

// En production, pas de rechargement à chaud : inutile de mémoriser
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;