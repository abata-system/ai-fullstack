import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { dummyMenus } from '../src/data/dummyMenus.js';

const prisma = new PrismaClient();

async function main() {
    // Admin
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    await prisma.admin.upsert({
        where: { username: process.env.ADMIN_USERNAME },
        update: {},
        create: { username: process.env.ADMIN_USERNAME, passwordHash },
    });

    // Kategori (urutan mengikuti kemunculan di dummyMenus)
    const names = [...new Set(dummyMenus.map((m) => m.category))];
    const kategori = {};
    for (const [i, nama] of names.entries()) {
        const row = await prisma.kategori.upsert({
        where: { nama },
        update: {},
        create: { nama, urutan: i + 1 },
        });
        kategori[nama] = row.id;
    }

    // Menu: hanya diisi kalau tabel masih kosong, supaya seed aman dijalankan ulang
    if ((await prisma.menu.count()) === 0) {
        for (const m of dummyMenus) {
        await prisma.menu.create({
            data: {
            kategoriId: kategori[m.category],
            nama: m.name,
            harga: m.price,
            gambarUrl: m.image,
            tersedia: m.isAvailable,
            },
        });
        }
    }

    console.log('Seed selesai.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect()); 