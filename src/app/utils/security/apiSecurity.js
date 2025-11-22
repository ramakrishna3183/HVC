// API Security Middleware
// This module provides comprehensive API security features

import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { apiRateLimit, validateRequest, sanitizeInput } from './rateLimiting';

// API security configuration
export const API_SECURITY_CONFIG = {
  maxRequestSize: 10 * 1024 * 1024, // 10MB
  allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  rateLimitWindow: 60 * 1000, // 1 minute
  maxRequestsPerWindow: 100
};

// API authentication middleware
export async function authenticateAPI(request) {
  try {
    const token = await getToken({ 
      req: request, 
      secret: process.env.NEXTAUTH_SECRET 
    });
    
    if (!token) {
      return {
        authenticated: false,
        error: 'Authentication required',
        status: 401
      };
    }
    
    // Check if user account is deactivated
    if (token.status === 'deactivated') {
      return {
        authenticated: false,
        error: 'Account deactivated',
        status: 403
      };
    }
    
    return {
      authenticated: true,
      user: {
        id: token.sub || token.id,
        email: token.email,
        role: token.role,
        status: token.status
      }
    };
  } catch (error) {
    console.error('API authentication error:', error);
    return {
      authenticated: false,
      error: 'Authentication failed',
      status: 401
    };
  }
}

// API authorization middleware
export function authorizeAPI(user, requiredRole = null, requiredPermissions = []) {
  // Check role-based access
  if (requiredRole && user.role !== requiredRole) {
    return {
      authorized: false,
      error: 'Insufficient permissions',
      status: 403
    };
  }
  
  // Check specific permissions (if implemented)
  if (requiredPermissions.length > 0) {
    // This would check against user permissions in database
    // For now, we'll implement basic role checking
    const hasPermission = requiredPermissions.every(permission => {
      // Basic permission checking logic
      return checkUserPermission(user, permission);
    });
    
    if (!hasPermission) {
      return {
        authorized: false,
        error: 'Missing required permissions',
        status: 403
      };
    }
  }
  
  return {
    authorized: true
  };
}

// Check user permission (basic implementation)
function checkUserPermission(user, permission) {
  // This is a basic implementation
  // In a real application, you'd check against user permissions in database
  
  const rolePermissions = {
    admin: ['read', 'write', 'delete', 'manage_users', 'manage_system'],
    user: ['read', 'write'],
    viewer: ['read']
  };
  
  const userPermissions = rolePermissions[user.role] || [];
  return userPermissions.includes(permission);
}

// Input validation middleware
export function validateAPIInput(data, schema) {
  const errors = [];
  
  // Required field validation
  if (schema.required) {
    schema.required.forEach(field => {
      if (!data[field] || data[field] === '') {
        errors.push(`${field} is required`);
      }
    });
  }
  
  // Type validation
  if (schema.types) {
    Object.entries(schema.types).forEach(([field, type]) => {
      if (data[field] !== undefined) {
        const actualType = typeof data[field];
        if (actualType !== type) {
          errors.push(`${field} must be of type ${type}`);
        }
      }
    });
  }
  
  // Format validation
  if (schema.formats) {
    Object.entries(schema.formats).forEach(([field, format]) => {
      if (data[field] !== undefined) {
        if (format === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data[field])) {
          errors.push(`${field} must be a valid email address`);
        }
        if (format === 'url' && !/^https?:\/\/.+/.test(data[field])) {
          errors.push(`${field} must be a valid URL`);
        }
        if (format === 'phone' && !/^\+?[\d\s\-\(\)]+$/.test(data[field])) {
          errors.push(`${field} must be a valid phone number`);
        }
      }
    });
  }
  
  // Length validation
  if (schema.lengths) {
    Object.entries(schema.lengths).forEach(([field, length]) => {
      if (data[field] !== undefined) {
        const value = String(data[field]);
        if (length.min && value.length < length.min) {
          errors.push(`${field} must be at least ${length.min} characters long`);
        }
        if (length.max && value.length > length.max) {
          errors.push(`${field} must be no more than ${length.max} characters long`);
        }
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Sanitize API input
export function sanitizeAPIInput(data) {
  const sanitized = {};
  
  Object.entries(data).forEach(([key, value]) => {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeInput(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map(item => 
        typeof item === 'string' ? sanitizeInput(item) : item
      );
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeAPIInput(value);
    } else {
      sanitized[key] = value;
    }
  });
  
  return sanitized;
}

// API security wrapper
export function createSecureAPIHandler(handler, options = {}) {
  return async function secureHandler(request) {
    try {
      // Rate limiting
      const clientIP = request.headers.get('x-forwarded-for') || 
                      request.headers.get('x-real-ip') || 
                      request.ip || 
                      'unknown';
      
      const rateLimitResult = await apiRateLimit(request, clientIP);
      if (!rateLimitResult.allowed) {
        return NextResponse.json(
          { error: 'Rate limit exceeded', retryAfter: rateLimitResult.retryAfter },
          { status: 429 }
        );
      }
      
      // Request validation
      const validation = validateRequest(request);
      if (!validation.isValid) {
        return NextResponse.json(
          { error: 'Invalid request', details: validation.errors },
          { status: 400 }
        );
      }
      
      // Authentication (if required)
      let authResult = { authenticated: true };
      if (options.requireAuth !== false) {
        authResult = await authenticateAPI(request);
        if (!authResult.authenticated) {
          return NextResponse.json(
            { error: authResult.error },
            { status: authResult.status }
          );
        }
      }
      
      // Authorization (if required)
      if (options.requiredRole || options.requiredPermissions) {
        const authzResult = authorizeAPI(
          authResult.user,
          options.requiredRole,
          options.requiredPermissions
        );
        if (!authzResult.authorized) {
          return NextResponse.json(
            { error: authzResult.error },
            { status: authzResult.status }
          );
        }
      }
      
      // Request size validation
      const contentLength = request.headers.get('content-length');
      if (contentLength && parseInt(contentLength) > API_SECURITY_CONFIG.maxRequestSize) {
        return NextResponse.json(
          { error: 'Request too large' },
          { status: 413 }
        );
      }
      
      // Method validation
      if (!API_SECURITY_CONFIG.allowedMethods.includes(request.method)) {
        return NextResponse.json(
          { error: 'Method not allowed' },
          { status: 405 }
        );
      }
      
      // Add security headers
      const response = await handler(request, authResult.user);
      addSecurityHeaders(response);
      
      return response;
      
    } catch (error) {
      console.error('API security error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  };
}

// Add security headers to response
function addSecurityHeaders(response) {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // CORS headers (adjust as needed)
  response.headers.set('Access-Control-Allow-Origin', process.env.NEXTAUTH_URL || 'http://localhost:3000');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  response.headers.set('Access-Control-Max-Age', '86400');
}

// Logging middleware
export function logAPIAccess(request, user, action) {
  const logData = {
    timestamp: new Date().toISOString(),
    method: request.method,
    url: request.url,
    userAgent: request.headers.get('user-agent'),
    ip: request.headers.get('x-forwarded-for') || request.ip,
    userId: user?.id,
    userEmail: user?.email,
    action: action
  };
  
  console.log('🔍 API Access:', JSON.stringify(logData, null, 2));
  
  // In production, you'd send this to a logging service
  // like Winston, Pino, or a cloud logging service
}

// Export utilities
export default {
  authenticateAPI,
  authorizeAPI,
  validateAPIInput,
  sanitizeAPIInput,
  createSecureAPIHandler,
  logAPIAccess,
  API_SECURITY_CONFIG
};
