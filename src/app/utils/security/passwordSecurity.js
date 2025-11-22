// Enhanced Password Security Utilities
// This module provides comprehensive password security features

import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// Password strength requirements
export const PASSWORD_REQUIREMENTS = {
  minLength: 8,
  maxLength: 128,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  forbiddenPatterns: [
    /password/i,
    /123456/i,
    /qwerty/i,
    /admin/i,
    /user/i,
    /login/i
  ]
};

// Password strength checker
export function checkPasswordStrength(password) {
  const errors = [];
  const warnings = [];
  
  // Length check
  if (password.length < PASSWORD_REQUIREMENTS.minLength) {
    errors.push(`Password must be at least ${PASSWORD_REQUIREMENTS.minLength} characters long`);
  }
  
  if (password.length > PASSWORD_REQUIREMENTS.maxLength) {
    errors.push(`Password must be no more than ${PASSWORD_REQUIREMENTS.maxLength} characters long`);
  }
  
  // Character requirements
  if (PASSWORD_REQUIREMENTS.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (PASSWORD_REQUIREMENTS.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (PASSWORD_REQUIREMENTS.requireNumbers && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (PASSWORD_REQUIREMENTS.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  // Forbidden patterns
  PASSWORD_REQUIREMENTS.forbiddenPatterns.forEach(pattern => {
    if (pattern.test(password)) {
      errors.push('Password contains forbidden patterns');
    }
  });
  
  // Additional security checks
  if (password.length < 12) {
    warnings.push('Consider using a password with at least 12 characters for better security');
  }
  
  // Check for common patterns
  if (/(.)\1{2,}/.test(password)) {
    warnings.push('Avoid repeating characters');
  }
  
  if (/123|abc|qwe/i.test(password)) {
    warnings.push('Avoid sequential characters');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    strength: calculatePasswordStrength(password)
  };
}

// Calculate password strength score (0-100)
function calculatePasswordStrength(password) {
  let score = 0;
  
  // Length scoring
  if (password.length >= 8) score += 10;
  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;
  
  // Character variety scoring
  if (/[a-z]/.test(password)) score += 10;
  if (/[A-Z]/.test(password)) score += 10;
  if (/\d/.test(password)) score += 10;
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 10;
  
  // Complexity scoring
  const uniqueChars = new Set(password).size;
  score += Math.min(uniqueChars * 2, 20);
  
  return Math.min(score, 100);
}

// Enhanced password hashing with salt rounds
export async function hashPassword(password) {
  const saltRounds = 12; // Increased from default 10 for better security
  return await bcrypt.hash(password, saltRounds);
}

// Verify password with timing attack protection
export async function verifyPassword(password, hashedPassword) {
  try {
    return await bcrypt.compare(password, hashedPassword);
  } catch (error) {
    // Always return false on error to prevent timing attacks
    console.error('Password verification error:', error);
    return false;
  }
}

// Generate secure random password
export function generateSecurePassword(length = 16) {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  
  // Ensure at least one character from each required type
  password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; // Uppercase
  password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; // Lowercase
  password += '0123456789'[Math.floor(Math.random() * 10)]; // Number
  password += '!@#$%^&*'[Math.floor(Math.random() * 8)]; // Special char
  
  // Fill remaining length
  for (let i = password.length; i < length; i++) {
    password += charset[Math.floor(Math.random() * charset.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

// Password history tracking (prevent reuse of recent passwords)
export class PasswordHistory {
  constructor(maxHistory = 5) {
    this.maxHistory = maxHistory;
  }
  
  async addPassword(userId, hashedPassword) {
    // This would typically store in database
    // For now, we'll use a simple in-memory approach
    const history = await this.getPasswordHistory(userId);
    history.unshift(hashedPassword);
    
    // Keep only the most recent passwords
    if (history.length > this.maxHistory) {
      history.splice(this.maxHistory);
    }
    
    await this.savePasswordHistory(userId, history);
  }
  
  async checkPasswordReuse(userId, newPassword) {
    const history = await this.getPasswordHistory(userId);
    
    for (const oldHash of history) {
      if (await verifyPassword(newPassword, oldHash)) {
        return true; // Password was reused
      }
    }
    
    return false; // Password is new
  }
  
  async getPasswordHistory(userId) {
    // This would typically fetch from database
    // For now, return empty array
    return [];
  }
  
  async savePasswordHistory(userId, history) {
    // This would typically save to database
    // Implementation depends on your database setup
  }
}

// Account lockout protection
export class AccountLockout {
  constructor(maxAttempts = 5, lockoutDuration = 15 * 60 * 1000) { // 15 minutes
    this.maxAttempts = maxAttempts;
    this.lockoutDuration = lockoutDuration;
    this.attempts = new Map(); // In production, use Redis or database
  }
  
  async recordFailedAttempt(identifier) {
    const now = Date.now();
    const attempts = this.attempts.get(identifier) || [];
    
    // Remove old attempts outside lockout window
    const recentAttempts = attempts.filter(time => now - time < this.lockoutDuration);
    recentAttempts.push(now);
    
    this.attempts.set(identifier, recentAttempts);
    
    return {
      attemptsLeft: Math.max(0, this.maxAttempts - recentAttempts.length),
      isLocked: recentAttempts.length >= this.maxAttempts,
      lockoutEndsAt: recentAttempts.length >= this.maxAttempts ? 
        new Date(now + this.lockoutDuration) : null
    };
  }
  
  async clearFailedAttempts(identifier) {
    this.attempts.delete(identifier);
  }
  
  async isAccountLocked(identifier) {
    const attempts = this.attempts.get(identifier) || [];
    const now = Date.now();
    const recentAttempts = attempts.filter(time => now - time < this.lockoutDuration);
    
    return recentAttempts.length >= this.maxAttempts;
  }
}

// Two-factor authentication utilities
export class TwoFactorAuth {
  static generateSecret() {
    return crypto.randomBytes(20).toString('hex');
  }
  
  static generateQRCodeURL(user, secret) {
    const issuer = 'HVC Portal';
    const encodedUser = encodeURIComponent(user);
    const encodedIssuer = encodeURIComponent(issuer);
    
    return `otpauth://totp/${encodedUser}?secret=${secret}&issuer=${encodedIssuer}`;
  }
  
  static generateTOTP(secret) {
    const crypto = require('crypto');
    const key = Buffer.from(secret, 'hex');
    const counter = Math.floor(Date.now() / 30000); // 30-second window
    const buffer = Buffer.alloc(8);
    buffer.writeUIntBE(counter, 0, 8);
    
    const hmac = crypto.createHmac('sha1', key).update(buffer).digest();
    const offset = hmac[hmac.length - 1] & 0xf;
    const code = ((hmac[offset] & 0x7f) << 24) |
                 ((hmac[offset + 1] & 0xff) << 16) |
                 ((hmac[offset + 2] & 0xff) << 8) |
                 (hmac[offset + 3] & 0xff);
    
    return (code % 1000000).toString().padStart(6, '0');
  }
  
  static verifyTOTP(secret, token) {
    const expectedToken = this.generateTOTP(secret);
    return token === expectedToken;
  }
}

export default {
  checkPasswordStrength,
  hashPassword,
  verifyPassword,
  generateSecurePassword,
  PasswordHistory,
  AccountLockout,
  TwoFactorAuth,
  PASSWORD_REQUIREMENTS
};
