import { PrismaClient } from '@prisma/client';

// Satu instance saja, supaya koneksi tidak menumpuk (penting di serverless)
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

globalForPrisma.prisma = prisma;