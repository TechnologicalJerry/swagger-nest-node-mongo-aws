export const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
/** Token expiry in seconds. Default 1 day (86400). Set JWT_EXPIRES_IN to override. */
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ? parseInt(process.env.JWT_EXPIRES_IN, 10) || 86400 : 86400;
/** Password reset token validity in milliseconds. Default 1 hour. Set RESET_TOKEN_EXPIRY_MS to override. */
export const RESET_TOKEN_EXPIRY_MS = process.env.RESET_TOKEN_EXPIRY_MS
  ? parseInt(process.env.RESET_TOKEN_EXPIRY_MS, 10) || 3600000
  : 3600000;
