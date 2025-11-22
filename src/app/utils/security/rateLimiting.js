// Rate Limiting and Brute Force Protection
// This module provides comprehensive rate limiting and security features

import { NextResponse } from 'next/server';

// Rate limiting configuration
export const RATE_LIMITS = {
  login: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxAttempts: 5,
    blockDuration: 30 * 60 * 1000, // 30 minutes
  },
  api: {
    windowMs: 1 * 60 * 1000, // 1 minute
    maxRequests: 100,
  },
  passwordReset: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxAttempts: 3,
  },
  registration: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxAttempts: 5,
  }
};

// In-memory store for rate limiting (use Redis in production)
class RateLimitStore {
  constructor() {
    this.store = new Map();
    this.cleanupInterval = setInterval(() => this.cleanup(), 5 * 60 * 1000); // Cleanup every 5 minutes
  }
  
  set(key, value, ttl) {
    this.store.set(key, {
      value,
      expires: Date.now() + ttl
    });
  }
  
  get(key) {
    const item = this.store.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expires) {
      this.store.delete(key);
      return null;
    }
    
    return item.value;
  }
  
  increment(key, ttl) {
    const current = this.get(key) || 0;
    this.set(key, current + 1, ttl);
    return current + 1;
  }
  
  cleanup() {
    const now = Date.now();
    for (const [key, item] of this.store.entries()) {
      if (now > item.expires) {
        this.store.delete(key);
      }
    }
  }
  
  destroy() {
    clearInterval(this.cleanupInterval);
    this.store.clear();
  }
}

const rateLimitStore = new RateLimitStore();

// Rate limiting middleware
export function createRateLimit(config) {
  return async function rateLimitMiddleware(request, identifier) {
    const key = `rate_limit:${config.type}:${identifier}`;
    const now = Date.now();
    
    // Get current count
    const currentCount = rateLimitStore.increment(key, config.windowMs);
    
    // Check if limit exceeded
    if (currentCount > config.maxAttempts) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: now + config.windowMs,
        retryAfter: Math.ceil((now + config.windowMs - Date.now()) / 1000)
      };
    }
    
    return {
      allowed: true,
      remaining: config.maxAttempts - currentCount,
      resetTime: now + config.windowMs
    };
  };
}

// Specific rate limiters
export const loginRateLimit = createRateLimit({
  type: 'login',
  ...RATE_LIMITS.login
});

export const apiRateLimit = createRateLimit({
  type: 'api',
  ...RATE_LIMITS.api
});

export const passwordResetRateLimit = createRateLimit({
  type: 'password_reset',
  ...RATE_LIMITS.passwordReset
});

export const registrationRateLimit = createRateLimit({
  type: 'registration',
  ...RATE_LIMITS.registration
});

// IP-based blocking
class IPBlocklist {
  constructor() {
    this.blockedIPs = new Map();
    this.suspiciousIPs = new Map();
  }
  
  blockIP(ip, reason, duration = 24 * 60 * 60 * 1000) { // 24 hours default
    this.blockedIPs.set(ip, {
      reason,
      blockedAt: Date.now(),
      expires: Date.now() + duration
    });
    
    console.log(`🚫 IP ${ip} blocked: ${reason}`);
  }
  
  isIPBlocked(ip) {
    const blockInfo = this.blockedIPs.get(ip);
    if (!blockInfo) return false;
    
    if (Date.now() > blockInfo.expires) {
      this.blockedIPs.delete(ip);
      return false;
    }
    
    return true;
  }
  
  recordSuspiciousActivity(ip, activity) {
    const current = this.suspiciousIPs.get(ip) || [];
    current.push({
      activity,
      timestamp: Date.now()
    });
    
    // Keep only last 10 activities
    if (current.length > 10) {
      current.splice(0, current.length - 10);
    }
    
    this.suspiciousIPs.set(ip, current);
    
    // Auto-block if too many suspicious activities
    const recentActivities = current.filter(
      act => Date.now() - act.timestamp < 60 * 60 * 1000 // Last hour
    );
    
    if (recentActivities.length >= 5) {
      this.blockIP(ip, 'Multiple suspicious activities detected');
    }
  }
  
  getIPInfo(ip) {
    return {
      isBlocked: this.isIPBlocked(ip),
      suspiciousActivities: this.suspiciousIPs.get(ip) || []
    };
  }
}

const ipBlocklist = new IPBlocklist();

// Security headers middleware
export function addSecurityHeaders(response) {
  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS protection
  response.headers.set('X-XSS-Protection', '1; mode=block');
  
  // Strict Transport Security (HTTPS only)
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  
  // Content Security Policy
  response.headers.set('Content-Security-Policy', 
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data: https:; " +
    "font-src 'self' data:; " +
    "connect-src 'self'; " +
    "frame-ancestors 'none';"
  );
  
  // Referrer Policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Permissions Policy
  response.headers.set('Permissions-Policy', 
    'camera=(), microphone=(), geolocation=(), payment=()'
  );
  
  return response;
}

// Request validation middleware
export function validateRequest(request) {
  const errors = [];
  
  // Check for suspicious patterns
  const userAgent = request.headers.get('user-agent') || '';
  const suspiciousPatterns = [
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
    /curl/i,
    /wget/i
  ];
  
  if (suspiciousPatterns.some(pattern => pattern.test(userAgent))) {
    errors.push('Suspicious user agent detected');
  }
  
  // Check request size
  const contentLength = request.headers.get('content-length');
  if (contentLength && parseInt(contentLength) > 10 * 1024 * 1024) { // 10MB
    errors.push('Request too large');
  }
  
  // Check for SQL injection patterns
  const url = request.url;
  const sqlPatterns = [
    /union\s+select/i,
    /drop\s+table/i,
    /delete\s+from/i,
    /insert\s+into/i,
    /update\s+set/i,
    /or\s+1\s*=\s*1/i
  ];
  
  if (sqlPatterns.some(pattern => pattern.test(url))) {
    errors.push('Potential SQL injection attempt');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Session security
export class SessionSecurity {
  constructor() {
    this.activeSessions = new Map();
  }
  
  createSession(userId, sessionData) {
    const sessionId = this.generateSessionId();
    const session = {
      id: sessionId,
      userId,
      createdAt: Date.now(),
      lastActivity: Date.now(),
      ipAddress: sessionData.ipAddress,
      userAgent: sessionData.userAgent,
      isActive: true
    };
    
    this.activeSessions.set(sessionId, session);
    return sessionId;
  }
  
  validateSession(sessionId, ipAddress, userAgent) {
    const session = this.activeSessions.get(sessionId);
    if (!session) return false;
    
    // Check if session is expired (24 hours)
    if (Date.now() - session.lastActivity > 24 * 60 * 60 * 1000) {
      this.activeSessions.delete(sessionId);
      return false;
    }
    
    // Check for session hijacking (IP or User-Agent change)
    if (session.ipAddress !== ipAddress || session.userAgent !== userAgent) {
      console.log('🚨 Potential session hijacking detected');
      this.activeSessions.delete(sessionId);
      return false;
    }
    
    // Update last activity
    session.lastActivity = Date.now();
    return true;
  }
  
  invalidateSession(sessionId) {
    this.activeSessions.delete(sessionId);
  }
  
  invalidateUserSessions(userId) {
    for (const [sessionId, session] of this.activeSessions.entries()) {
      if (session.userId === userId) {
        this.activeSessions.delete(sessionId);
      }
    }
  }
  
  generateSessionId() {
    return require('crypto').randomBytes(32).toString('hex');
  }
  
  getActiveSessions(userId) {
    const sessions = [];
    for (const session of this.activeSessions.values()) {
      if (session.userId === userId) {
        sessions.push(session);
      }
    }
    return sessions;
  }
}

const sessionSecurity = new SessionSecurity();

// CSRF Protection
export function generateCSRFToken() {
  return require('crypto').randomBytes(32).toString('hex');
}

export function validateCSRFToken(token, sessionToken) {
  return token === sessionToken;
}

// Input sanitization
export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  
  // Remove potentially dangerous characters
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .trim();
}

// Export utilities
export {
  rateLimitStore,
  ipBlocklist,
  sessionSecurity,
  RateLimitStore,
  IPBlocklist
};

export default {
  createRateLimit,
  loginRateLimit,
  apiRateLimit,
  passwordResetRateLimit,
  registrationRateLimit,
  addSecurityHeaders,
  validateRequest,
  generateCSRFToken,
  validateCSRFToken,
  sanitizeInput,
  RATE_LIMITS
};
