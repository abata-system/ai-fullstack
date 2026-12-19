import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler.js';

export function requireAdmin(req, res, next) {
    const [type, token] = (req.headers.authorization || '').split(' ');
    if (type !== 'Bearer' || !token) {
        return next(new AppError(401, 'Silakan login terlebih dahulu'));
    }
    try {
        req.admin = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        next(new AppError(401, 'Sesi tidak valid atau sudah berakhir'));
    }
}