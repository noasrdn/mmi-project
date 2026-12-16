
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  // Prisma 7 : connexion PostgreSQL via le pooler Neon
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL_POOLED!,
  });

  return new PrismaClient({ adapter, log: ["warn", "error"] });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
