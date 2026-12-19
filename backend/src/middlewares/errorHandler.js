export class AppError extends Error {
    constructor(status, message, errors) {
        super(message);
        this.name = 'AppError'
        this.status = status;
        this.errors = errors;
    }
}

export function notFound(req, res) {
    res.status(404).json({ message: 'Endpoint tidak ditemukan' });
}

export function errorHandler(err, req, res, next) {
    if (err instanceof AppError) {
        return res.status(err.status).json({ message: err.message, errors: err.errors });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Format JSON tidak valid' });
    }
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
}