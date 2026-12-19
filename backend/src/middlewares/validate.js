import { AppError } from './errorHandler.js';

export const validate = (schema, source = 'body') => (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
        const errors = result.error.issues.map((i) => ({
            field: i.path.join('.') || source,
            message: i.message,
        }));
        return next(new AppError(400, 'Data tidak valid', errors));
    }
    req.validated = result.data;
    next();
};