// Environment Configuration
// This file centralizes all environment variables and provides fallbacks

export const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://Hvcpotal:12345@cluster0.rw8ipin.mongodb.net/hvc_portal?retryWrites=true&w=majority&appName=Cluster0";

export const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET || "12345";

export const NEXTAUTH_URL = process.env.NEXTAUTH_URL || "http://localhost:3002";

export const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || "AIzaSyA5t4d6c-vCkNh-hknavTfAvNroRUI0a2k";

export const SECRET_KEY = process.env.SECRET_KEY || "12345";

export const NODE_ENV = process.env.NODE_ENV || "development";

// Additional configuration values
export const DB_NAME = process.env.DB_NAME || "hvc_portal";
export const DB_TIMEOUT = parseInt(process.env.DB_TIMEOUT) || 30000;
export const API_TIMEOUT = parseInt(process.env.API_TIMEOUT) || 10000;
export const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024; // 5MB
export const MAX_FILES = parseInt(process.env.MAX_FILES) || 10;
export const SESSION_MAX_AGE = parseInt(process.env.SESSION_MAX_AGE) || 24 * 60 * 60; // 24 hours

// Admin Configuration
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@hvc.com";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

// Security Configuration
export const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
export const JWT_SECRET = process.env.JWT_SECRET || NEXTAUTH_SECRET;

// Security Settings
export const RATE_LIMIT_WINDOW = parseInt(process.env.RATE_LIMIT_WINDOW) || 15 * 60 * 1000; // 15 minutes
export const MAX_LOGIN_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5;
export const LOCKOUT_DURATION = parseInt(process.env.LOCKOUT_DURATION) || 15 * 60 * 1000; // 15 minutes

// Validation function
export function validateConfig() {
  // This function can be used to validate configuration
  // For now, it's a placeholder
}

// Export a config object for convenience
export const config = {
  MONGODB_URI,
  NEXTAUTH_SECRET,
  NEXTAUTH_URL,
  YOUTUBE_API_KEY,
  SECRET_KEY,
  NODE_ENV,
  DB_NAME,
  DB_TIMEOUT,
  API_TIMEOUT,
  MAX_FILE_SIZE,
  MAX_FILES,
  SESSION_MAX_AGE,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  ENCRYPTION_KEY,
  JWT_SECRET,
  RATE_LIMIT_WINDOW,
  MAX_LOGIN_ATTEMPTS,
  LOCKOUT_DURATION
};

export default config;