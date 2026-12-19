export const EXPIRE_MINUTES = Number(process.env.ORDER_EXPIRE_MINUTES) || 10;
export const expiresAtOf = (createdAt) => new Date(createdAt.getTime() + EXPIRE_MINUTES * 60 * 1000);