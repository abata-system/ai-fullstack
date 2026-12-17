import 'dotenv/config';
import { prisma } from '../src/lib/prisma.js';

const result = await prisma.pesanan.deleteMany({});
console.log(`Terhapus: ${result.count} pesanan (beserta item, pembayaran, riwayat)`);
await prisma.$disconnect();