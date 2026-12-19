import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';

const DUMMY_HASH = bcrypt.hashSync('tidak-dipakai', 10);

export const login = async (req, res) => {
    const { username, password } = req.validated;

    const admin = await prisma.admin.findUnique({ where: { username } });
    const passwordOk = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
    if (!admin || !passwordOk) {
        throw new AppError(401, 'Username atau password salah.');
    }

    const token = jwt.sign(
        { sub: admin.username, adminId: admin.id, role: 'admin' },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
    );
    res.json({ data: { token } });
};