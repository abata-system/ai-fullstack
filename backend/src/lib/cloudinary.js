import { v2 as cloudinary } from 'cloudinary';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { AppError } from '../middlewares/errorHandler.js';

const hasCloudinary = () =>
    Boolean(
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    );

const detectImageExt = (buffer, mimeHint = '') => {
    if (mimeHint.includes('png')) return 'png';
    if (mimeHint.includes('webp')) return 'webp';
    if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50) return 'png';
    if (buffer.length >= 12 && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
    return 'jpg';
};

async function saveLocalImage(buffer, folder, mimeHint = '') {
    const ext = detectImageExt(buffer, mimeHint);
    const safeFolder = String(folder || 'uploads').replace(/[^a-zA-Z0-9_-]/g, '');
    const fileName = `${randomUUID()}.${ext}`;
    const targetDir = path.resolve(process.cwd(), 'uploads', safeFolder);
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(path.join(targetDir, fileName), buffer);

    const origin = (process.env.PUBLIC_API_ORIGIN || `http://localhost:${process.env.PORT || 5000}`).replace(/\/+$/, '');
    return `${origin}/uploads/${safeFolder}/${fileName}`;
}

export const uploadImage = (buffer, folder = 'bukti-bayar', mimeHint = '') => {
    if (!hasCloudinary()) {
        if (process.env.VERCEL) {
            return Promise.reject(
                new AppError(
                    503,
                    'Penyimpanan gambar belum dikonfigurasi di server. Atur CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET pada Environment Variables Vercel.'
                )
            );
        }
        return saveLocalImage(buffer, folder, mimeHint);
    }

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    return new Promise((resolve, reject) => {
        cloudinary.uploader
            .upload_stream(
                { folder, resource_type: 'image', allowed_formats: ['jpg', 'png', 'webp'] },
                (err, result) => (err ? reject(err) : resolve(result.secure_url))
            )
            .end(buffer);
    });
};

export const saveMenuImage = async (image) => {
    if (!image?.startsWith('data:image/')) return image;
    const [meta, data] = image.split(',');
    return uploadImage(Buffer.from(data, 'base64'), 'menu', meta);
};