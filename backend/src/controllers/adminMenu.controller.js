import { prisma } from '../lib/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';
import { toMenuDto, parseId } from '../utils/mappers.js';
import { saveMenuImage } from '../lib/cloudinary.js';
import { syncAiKnowledge } from '../lib/aiClient.js';

const include = { kategori: true };

const triggerAiSync = () => {
    prisma.menu
        .findMany({
            where: { aktif: true },
            include,
            orderBy: [{ kategori: { urutan: 'asc' } }, { id: 'asc' }],
        })
        .then((rows) => syncAiKnowledge(rows))
        .catch(() => {});
};

const kategoriId = async (nama) => {
    const existing = await prisma.kategori.findUnique({ where: { nama } });
    if (existing) return existing.id;
    const last = await prisma.kategori.aggregate({ _max: { urutan: true } });
    const created = await prisma.kategori.create({
        data: { nama, urutan: (last._max.urutan ?? 0) + 1 },
    });
    return created.id;
};

const findMenu = async (id) => {
    const menu = await prisma.menu.findUnique({ where: { id }, include });
    if (!menu) throw new AppError(404, 'Menu tidak ditemukan.');
    return menu;
};

export const listMenus = async (req, res) => {
    const menus = await prisma.menu.findMany({
        include,
        orderBy: [{ kategori: { urutan: 'asc' } }, { id: 'asc' }],
    });
    res.json({ data: menus.map(toMenuDto) });
};

export const createMenu = async (req, res) => {
    const v = req.validated;
    const menu = await prisma.menu.create({
        data: {
        kategoriId: await kategoriId(v.category),
        nama: v.name,
        harga: v.price,
        deskripsi: v.description,
        gambarUrl: await saveMenuImage(v.image),
        tersedia: v.isAvailable,
        },
        include,
    });
    res.status(201).json({ data: toMenuDto(menu) });
    triggerAiSync();
};

export const updateMenu = async (req, res) => {
    const id = parseId(req.params.id, 'Menu');
    await findMenu(id);
    const v = req.validated;

    const menu = await prisma.menu.update({
        where: { id },
        data: {
        ...(v.category !== undefined && { kategoriId: await kategoriId(v.category) }),
        ...(v.name !== undefined && { nama: v.name }),
        ...(v.price !== undefined && { harga: v.price }),
        ...(v.description !== undefined && { deskripsi: v.description }),
        ...(v.image !== undefined && { gambarUrl: await saveMenuImage(v.image) }),
        ...(v.isAvailable !== undefined && { tersedia: v.isAvailable }),
        },
        include,
    });
    res.json({ data: toMenuDto(menu) });
    triggerAiSync();
};

export const deleteMenu = async (req, res) => {
    const id = parseId(req.params.id, 'Menu');
    await findMenu(id);

    const pernahDipesan = (await prisma.itemPesanan.count({ where: { menuId: id } })) > 0;
    if (pernahDipesan) {
        await prisma.menu.update({ where: { id }, data: { tersedia: false } });
        res.json({ data: { deactivated: true } });
        triggerAiSync();
        return;
    }

    await prisma.menu.delete({ where: { id } });
    res.json({ data: { deactivated: false } });
    triggerAiSync();
};