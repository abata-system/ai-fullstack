import { v2 as cloudinary } from 'cloudinary';

export const uploadImage = (buffer, folder = 'bukti-bayar') => {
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

export const saveMenuImage = async (image) =>
    image?.startsWith('data:image/')
        ? uploadImage(Buffer.from(image.split(',')[1], 'base64'), 'menu')
        : image;