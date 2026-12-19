import { PrismaClient } from '@prisma/client';

// Satu instance saja, supaya koneksi tidak menumpuk (penting di serverless)
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;