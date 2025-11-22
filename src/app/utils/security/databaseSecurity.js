// Database Security Utilities
// This module provides comprehensive database security features

import mongoose from 'mongoose';
import { sanitizeInput } from './rateLimiting';

// Database security configuration
export const DB_SECURITY_CONFIG = {
  maxQueryTime: 30000, // 30 seconds
  maxResults: 1000,
  allowedOperations: ['find', 'findOne', 'findById', 'create', 'update', 'delete'],
  sensitiveFields: ['password', 'token', 'secret', 'key', 'salt']
};

// Query sanitization
export function sanitizeQuery(query) {
  if (!query || typeof query !== 'object') return query;
  
  const sanitized = {};
  
  Object.entries(query).forEach(([key, value]) => {
    // Sanitize field names
    const sanitizedKey = sanitizeInput(key);
    
    // Sanitize values based on type
    if (typeof value === 'string') {
      sanitized[sanitizedKey] = sanitizeInput(value);
    } else if (typeof value === 'object' && value !== null) {
      if (Array.isArray(value)) {
        sanitized[sanitizedKey] = value.map(item => 
          typeof item === 'string' ? sanitizeInput(item) : item
        );
      } else {
        sanitized[sanitizedKey] = sanitizeQuery(value);
      }
    } else {
      sanitized[sanitizedKey] = value;
    }
  });
  
  return sanitized;
}

// Prevent NoSQL injection
export function preventNoSQLInjection(query) {
  const dangerousPatterns = [
    /\$where/i,
    /\$regex/i,
    /\$ne/i,
    /\$gt/i,
    /\$lt/i,
    /\$gte/i,
    /\$lte/i,
    /\$in/i,
    /\$nin/i,
    /\$exists/i,
    /\$or/i,
    /\$and/i,
    /\$not/i,
    /\$nor/i,
    /\$all/i,
    /\$elemMatch/i,
    /\$size/i,
    /\$type/i,
    /\$mod/i,
    /\$text/i,
    /\$geoNear/i,
    /\$geoWithin/i,
    /\$geoIntersects/i,
    /\$near/i,
    /\$nearSphere/i,
    /\$center/i,
    /\$centerSphere/i,
    /\$box/i,
    /\$polygon/i,
    /\$geometry/i,
    /\$maxDistance/i,
    /\$minDistance/i,
    /\$slice/i,
    /\$push/i,
    /\$pull/i,
    /\$addToSet/i,
    /\$pop/i,
    /\$inc/i,
    /\$mul/i,
    /\$rename/i,
    /\$setOnInsert/i,
    /\$unset/i,
    /\$min/i,
    /\$max/i,
    /\$currentDate/i,
    /\$bit/i,
    /\$isolated/i,
    /\$comment/i,
    /\$explain/i,
    /\$hint/i,
    /\$maxScan/i,
    /\$maxTimeMS/i,
    /\$orderby/i,
    /\$returnKey/i,
    /\$showDiskLoc/i,
    /\$snapshot/i,
    /\$tailable/i,
    /\$awaitData/i,
    /\$oplogReplay/i,
    /\$noCursorTimeout/i,
    /\$allowDiskUse/i,
    /\$batchSize/i,
    /\$limit/i,
    /\$skip/i,
    /\$sort/i,
    /\$natural/i,
    /\$indexHint/i,
    /\$min/i,
    /\$max/i,
    /\$returnKey/i,
    /\$showDiskLoc/i,
    /\$snapshot/i,
    /\$tailable/i,
    /\$awaitData/i,
    /\$oplogReplay/i,
    /\$noCursorTimeout/i,
    /\$allowDiskUse/i,
    /\$batchSize/i,
    /\$limit/i,
    /\$skip/i,
    /\$sort/i,
    /\$natural/i,
    /\$indexHint/i
  ];
  
  const queryString = JSON.stringify(query);
  
  for (const pattern of dangerousPatterns) {
    if (pattern.test(queryString)) {
      throw new Error('Potentially dangerous query detected');
    }
  }
  
  return query;
}

// Secure query builder
export class SecureQueryBuilder {
  constructor(model) {
    this.model = model;
    this.query = {};
    this.options = {};
  }
  
  where(field, operator, value) {
    // Sanitize field name
    const sanitizedField = sanitizeInput(field);
    
    // Validate operator
    const allowedOperators = ['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'in', 'nin', 'exists', 'regex'];
    if (operator && !allowedOperators.includes(operator)) {
      throw new Error(`Invalid operator: ${operator}`);
    }
    
    // Sanitize value
    const sanitizedValue = typeof value === 'string' ? sanitizeInput(value) : value;
    
    if (operator) {
      this.query[sanitizedField] = { [`$${operator}`]: sanitizedValue };
    } else {
      this.query[sanitizedField] = sanitizedValue;
    }
    
    return this;
  }
  
  limit(count) {
    if (count > DB_SECURITY_CONFIG.maxResults) {
      throw new Error(`Limit exceeds maximum allowed: ${DB_SECURITY_CONFIG.maxResults}`);
    }
    this.options.limit = count;
    return this;
  }
  
  skip(count) {
    this.options.skip = count;
    return this;
  }
  
  sort(field, direction = 1) {
    const sanitizedField = sanitizeInput(field);
    this.options.sort = { [sanitizedField]: direction };
    return this;
  }
  
  select(fields) {
    const sanitizedFields = fields.map(field => sanitizeInput(field));
    this.options.select = sanitizedFields.join(' ');
    return this;
  }
  
  async execute() {
    // Prevent NoSQL injection
    preventNoSQLInjection(this.query);
    
    // Set timeout
    this.options.maxTimeMS = DB_SECURITY_CONFIG.maxQueryTime;
    
    try {
      return await this.model.find(this.query, null, this.options);
    } catch (error) {
      console.error('Secure query execution error:', error);
      throw new Error('Query execution failed');
    }
  }
}

// Data encryption utilities
export class DataEncryption {
  constructor(secretKey) {
    this.secretKey = secretKey || process.env.ENCRYPTION_KEY;
    if (!this.secretKey) {
      throw new Error('Encryption key not provided');
    }
  }
  
  encrypt(text) {
    const crypto = require('crypto');
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher('aes-256-cbc', this.secretKey);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
  }
  
  decrypt(encryptedText) {
    const crypto = require('crypto');
    const textParts = encryptedText.split(':');
    const iv = Buffer.from(textParts.shift(), 'hex');
    const encryptedData = textParts.join(':');
    const decipher = crypto.createDecipher('aes-256-cbc', this.secretKey);
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }
}

// Audit logging
export class AuditLogger {
  constructor() {
    this.logs = new Map(); // In production, use database or logging service
  }
  
  log(userId, action, resource, details = {}) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      userId,
      action,
      resource,
      details,
      ip: details.ip || 'unknown',
      userAgent: details.userAgent || 'unknown'
    };
    
    // Store in memory (in production, save to database)
    const key = `${userId}_${Date.now()}`;
    this.logs.set(key, logEntry);
    
    console.log('📝 Audit Log:', JSON.stringify(logEntry, null, 2));
    
    // Keep only last 1000 logs per user
    const userLogs = Array.from(this.logs.entries())
      .filter(([k, v]) => v.userId === userId)
      .sort((a, b) => new Date(b[1].timestamp) - new Date(a[1].timestamp))
      .slice(0, 1000);
    
    // Clean up old logs
    this.logs.clear();
    userLogs.forEach(([k, v]) => this.logs.set(k, v));
  }
  
  getLogs(userId, limit = 100) {
    return Array.from(this.logs.values())
      .filter(log => log.userId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }
  
  getAllLogs(limit = 1000) {
    return Array.from(this.logs.values())
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }
}

// Database connection security
export function secureDBConnection() {
  // Add connection event listeners for security monitoring
  mongoose.connection.on('connected', () => {
    console.log('🔒 Secure database connection established');
  });
  
  mongoose.connection.on('error', (error) => {
    console.error('🚨 Database security error:', error);
  });
  
  mongoose.connection.on('disconnected', () => {
    console.log('🔒 Database connection closed');
  });
  
  // Add query middleware for security
  mongoose.plugin((schema) => {
    schema.pre('find', function() {
      // Log all find operations
      console.log('🔍 Database query:', this.getQuery());
    });
    
    schema.pre('save', function() {
      // Log all save operations
      console.log('💾 Database save:', this.toObject());
    });
    
    schema.pre('remove', function() {
      // Log all remove operations
      console.log('🗑️ Database remove:', this.toObject());
    });
  });
}

// Field-level security
export function applyFieldSecurity(document, userRole) {
  const sensitiveFields = DB_SECURITY_CONFIG.sensitiveFields;
  const securedDocument = { ...document };
  
  // Remove sensitive fields based on user role
  if (userRole !== 'admin') {
    sensitiveFields.forEach(field => {
      delete securedDocument[field];
    });
  }
  
  return securedDocument;
}

// Export utilities
export default {
  sanitizeQuery,
  preventNoSQLInjection,
  SecureQueryBuilder,
  DataEncryption,
  AuditLogger,
  secureDBConnection,
  applyFieldSecurity,
  DB_SECURITY_CONFIG
};
