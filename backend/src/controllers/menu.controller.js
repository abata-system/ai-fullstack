import { prisma } from '../lib/prisma.js';
import { toMenuDto } from '../utils/mappers.js';

export const getMenu = async (req, res) => {
    const menus = await prisma.menu.findMany({
        where: { aktif: true },
        include: { kategori: true },
        orderBy: [{ kategori: { urutan: 'asc' } }, { id: 'asc' }],
    });
    res.json({ data: menus.map(toMenuDto) });
};