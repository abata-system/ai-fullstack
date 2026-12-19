import multer from 'multer';
import { AppError } from './errorHandler.js';

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return cb(null, true);
        cb(new AppError(400, 'File harus berupa gambar JPG, PNG, atau WEBP.'));
    },
}).single('proof');

export const uploadProofFile = (req, res, next) =>
    upload(req, res, (err) => {
        if (err?.code === 'LIMIT_FILE_SIZE') return next(new AppError(400, 'Ukuran gambar maksimal 2 MB.'));
        next(err);
    });