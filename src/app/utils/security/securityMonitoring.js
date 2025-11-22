// Security Monitoring and Alerting System
// This module provides comprehensive security monitoring and alerting

import { AuditLogger } from './databaseSecurity';
import { ipBlocklist } from './rateLimiting';

// Security event types
export const SECURITY_EVENTS = {
  LOGIN_FAILURE: 'login_failure',
  LOGIN_SUCCESS: 'login_success',
  ACCOUNT_LOCKOUT: 'account_lockout',
  SUSPICIOUS_ACTIVITY: 'suspicious_activity',
  UNAUTHORIZED_ACCESS: 'unauthorized_access',
  DATA_BREACH_ATTEMPT: 'data_breach_attempt',
  SQL_INJECTION: 'sql_injection',
  XSS_ATTEMPT: 'xss_attempt',
  CSRF_ATTEMPT: 'csrf_attempt',
  RATE_LIMIT_EXCEEDED: 'rate_limit_exceeded',
  IP_BLOCKED: 'ip_blocked',
  ADMIN_ACCESS: 'admin_access',
  PASSWORD_CHANGE: 'password_change',
  ACCOUNT_CREATION: 'account_creation',
  ACCOUNT_DEACTIVATION: 'account_deactivation'
};

// Security monitoring class
export class SecurityMonitor {
  constructor() {
    this.events = new Map();
    this.alerts = [];
    this.thresholds = {
      failedLogins: 5,
      suspiciousActivities: 3,
      unauthorizedAccess: 1,
      rateLimitExceeded: 10
    };
    this.auditLogger = new AuditLogger();
  }
  
  // Record security event
  recordEvent(eventType, details) {
    const event = {
      id: this.generateEventId(),
      type: eventType,
      timestamp: new Date().toISOString(),
      details: {
        ...details,
        severity: this.getEventSeverity(eventType)
      }
    };
    
    // Store event
    this.events.set(event.id, event);
    
    // Log to audit system
    this.auditLogger.log(
      details.userId || 'system',
      eventType,
      details.resource || 'security',
      details
    );
    
    // Check for alerts
    this.checkForAlerts(event);
    
    // Clean up old events (keep last 1000)
    this.cleanupEvents();
    
    console.log(`🚨 Security Event [${eventType}]:`, JSON.stringify(event, null, 2));
    
    return event;
  }
  
  // Get event severity
  getEventSeverity(eventType) {
    const severityMap = {
      [SECURITY_EVENTS.LOGIN_FAILURE]: 'low',
      [SECURITY_EVENTS.LOGIN_SUCCESS]: 'info',
      [SECURITY_EVENTS.ACCOUNT_LOCKOUT]: 'medium',
      [SECURITY_EVENTS.SUSPICIOUS_ACTIVITY]: 'high',
      [SECURITY_EVENTS.UNAUTHORIZED_ACCESS]: 'critical',
      [SECURITY_EVENTS.DATA_BREACH_ATTEMPT]: 'critical',
      [SECURITY_EVENTS.SQL_INJECTION]: 'critical',
      [SECURITY_EVENTS.XSS_ATTEMPT]: 'high',
      [SECURITY_EVENTS.CSRF_ATTEMPT]: 'high',
      [SECURITY_EVENTS.RATE_LIMIT_EXCEEDED]: 'medium',
      [SECURITY_EVENTS.IP_BLOCKED]: 'medium',
      [SECURITY_EVENTS.ADMIN_ACCESS]: 'info',
      [SECURITY_EVENTS.PASSWORD_CHANGE]: 'info',
      [SECURITY_EVENTS.ACCOUNT_CREATION]: 'info',
      [SECURITY_EVENTS.ACCOUNT_DEACTIVATION]: 'medium'
    };
    
    return severityMap[eventType] || 'low';
  }
  
  // Check for alerts based on event patterns
  checkForAlerts(event) {
    const alerts = [];
    
    // Check for multiple failed logins
    if (event.type === SECURITY_EVENTS.LOGIN_FAILURE) {
      const recentFailures = this.getRecentEvents(
        SECURITY_EVENTS.LOGIN_FAILURE,
        event.details.userId || event.details.email,
        15 * 60 * 1000 // 15 minutes
      );
      
      if (recentFailures.length >= this.thresholds.failedLogins) {
        alerts.push({
          type: 'multiple_failed_logins',
          severity: 'high',
          message: `Multiple failed login attempts detected for ${event.details.email}`,
          details: {
            count: recentFailures.length,
            timeWindow: '15 minutes',
            userId: event.details.userId,
            email: event.details.email
          }
        });
      }
    }
    
    // Check for suspicious IP activity
    if (event.details.ip) {
      const suspiciousActivities = this.getRecentEventsByIP(
        event.details.ip,
        60 * 60 * 1000 // 1 hour
      );
      
      if (suspiciousActivities.length >= this.thresholds.suspiciousActivities) {
        alerts.push({
          type: 'suspicious_ip_activity',
          severity: 'high',
          message: `Suspicious activity detected from IP ${event.details.ip}`,
          details: {
            ip: event.details.ip,
            activityCount: suspiciousActivities.length,
            timeWindow: '1 hour'
          }
        });
      }
    }
    
    // Check for unauthorized access attempts
    if (event.type === SECURITY_EVENTS.UNAUTHORIZED_ACCESS) {
      alerts.push({
        type: 'unauthorized_access',
        severity: 'critical',
        message: `Unauthorized access attempt detected`,
        details: event.details
      });
    }
    
    // Process alerts
    alerts.forEach(alert => this.processAlert(alert));
  }
  
  // Process security alert
  processAlert(alert) {
    alert.id = this.generateEventId();
    alert.timestamp = new Date().toISOString();
    
    this.alerts.push(alert);
    
    // Log alert
    console.log(`🚨 SECURITY ALERT [${alert.severity.toUpperCase()}]:`, alert.message);
    
    // Take automatic actions based on severity
    switch (alert.severity) {
      case 'critical':
        this.handleCriticalAlert(alert);
        break;
      case 'high':
        this.handleHighAlert(alert);
        break;
      case 'medium':
        this.handleMediumAlert(alert);
        break;
      default:
        this.handleLowAlert(alert);
    }
    
    // Send notifications (implement based on your notification system)
    this.sendNotification(alert);
  }
  
  // Handle critical alerts
  handleCriticalAlert(alert) {
    console.log('🚨 CRITICAL ALERT - Taking immediate action');
    
    // Block IP if unauthorized access
    if (alert.type === 'unauthorized_access' && alert.details.ip) {
      ipBlocklist.blockIP(alert.details.ip, 'Critical security alert', 24 * 60 * 60 * 1000);
    }
    
    // Lock user account if multiple failed logins
    if (alert.type === 'multiple_failed_logins' && alert.details.email) {
      // This would typically lock the user account in the database
      console.log(`🔒 Locking account for ${alert.details.email}`);
    }
  }
  
  // Handle high alerts
  handleHighAlert(alert) {
    console.log('⚠️ HIGH ALERT - Monitoring closely');
    
    // Increase monitoring for suspicious IPs
    if (alert.type === 'suspicious_ip_activity') {
      // Add to watchlist
      console.log(`👁️ Adding IP ${alert.details.ip} to watchlist`);
    }
  }
  
  // Handle medium alerts
  handleMediumAlert(alert) {
    console.log('📊 MEDIUM ALERT - Logging for review');
  }
  
  // Handle low alerts
  handleLowAlert(alert) {
    console.log('ℹ️ LOW ALERT - Logged for reference');
  }
  
  // Send notification (implement based on your needs)
  sendNotification(alert) {
    // This could send emails, Slack messages, SMS, etc.
    console.log(`📧 Notification sent for alert: ${alert.message}`);
  }
  
  // Get recent events
  getRecentEvents(eventType, identifier, timeWindow) {
    const cutoff = Date.now() - timeWindow;
    
    return Array.from(this.events.values())
      .filter(event => 
        event.type === eventType &&
        (event.details.userId === identifier || event.details.email === identifier) &&
        new Date(event.timestamp).getTime() > cutoff
      );
  }
  
  // Get recent events by IP
  getRecentEventsByIP(ip, timeWindow) {
    const cutoff = Date.now() - timeWindow;
    
    return Array.from(this.events.values())
      .filter(event => 
        event.details.ip === ip &&
        new Date(event.timestamp).getTime() > cutoff
      );
  }
  
  // Generate unique event ID
  generateEventId() {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Clean up old events
  cleanupEvents() {
    const maxEvents = 1000;
    if (this.events.size > maxEvents) {
      const events = Array.from(this.events.entries())
        .sort((a, b) => new Date(b[1].timestamp) - new Date(a[1].timestamp))
        .slice(0, maxEvents);
      
      this.events.clear();
      events.forEach(([id, event]) => this.events.set(id, event));
    }
  }
  
  // Get security dashboard data
  getDashboardData() {
    const now = Date.now();
    const last24Hours = now - (24 * 60 * 60 * 1000);
    const last7Days = now - (7 * 24 * 60 * 60 * 1000);
    
    const recentEvents = Array.from(this.events.values())
      .filter(event => new Date(event.timestamp).getTime() > last24Hours);
    
    const eventsByType = {};
    const eventsBySeverity = {};
    const topIPs = {};
    const topUsers = {};
    
    recentEvents.forEach(event => {
      // Count by type
      eventsByType[event.type] = (eventsByType[event.type] || 0) + 1;
      
      // Count by severity
      eventsBySeverity[event.details.severity] = (eventsBySeverity[event.details.severity] || 0) + 1;
      
      // Count by IP
      if (event.details.ip) {
        topIPs[event.details.ip] = (topIPs[event.details.ip] || 0) + 1;
      }
      
      // Count by user
      if (event.details.userId) {
        topUsers[event.details.userId] = (topUsers[event.details.userId] || 0) + 1;
      }
    });
    
    return {
      totalEvents: recentEvents.length,
      eventsByType,
      eventsBySeverity,
      topIPs: Object.entries(topIPs)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10),
      topUsers: Object.entries(topUsers)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10),
      recentAlerts: this.alerts.slice(-10),
      activeAlerts: this.alerts.filter(alert => 
        new Date(alert.timestamp).getTime() > last24Hours
      ).length
    };
  }
  
  // Get security report
  getSecurityReport(timeframe = '24h') {
    const timeframes = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000
    };
    
    const timeWindow = timeframes[timeframe] || timeframes['24h'];
    const cutoff = Date.now() - timeWindow;
    
    const events = Array.from(this.events.values())
      .filter(event => new Date(event.timestamp).getTime() > cutoff);
    
    return {
      timeframe,
      totalEvents: events.length,
      eventsByType: this.groupEventsByType(events),
      eventsBySeverity: this.groupEventsBySeverity(events),
      topThreats: this.getTopThreats(events),
      recommendations: this.getRecommendations(events)
    };
  }
  
  // Helper methods
  groupEventsByType(events) {
    const grouped = {};
    events.forEach(event => {
      grouped[event.type] = (grouped[event.type] || 0) + 1;
    });
    return grouped;
  }
  
  groupEventsBySeverity(events) {
    const grouped = {};
    events.forEach(event => {
      grouped[event.details.severity] = (grouped[event.details.severity] || 0) + 1;
    });
    return grouped;
  }
  
  getTopThreats(events) {
    const threats = {};
    events.forEach(event => {
      if (event.details.severity === 'high' || event.details.severity === 'critical') {
        threats[event.type] = (threats[event.type] || 0) + 1;
      }
    });
    
    return Object.entries(threats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }
  
  getRecommendations(events) {
    const recommendations = [];
    
    const failedLogins = events.filter(e => e.type === SECURITY_EVENTS.LOGIN_FAILURE).length;
    if (failedLogins > 10) {
      recommendations.push('Consider implementing CAPTCHA for login attempts');
    }
    
    const suspiciousIPs = new Set(events
      .filter(e => e.details.severity === 'high')
      .map(e => e.details.ip)
    ).size;
    
    if (suspiciousIPs > 5) {
      recommendations.push('Review and update IP whitelist/blacklist');
    }
    
    const unauthorizedAccess = events.filter(e => e.type === SECURITY_EVENTS.UNAUTHORIZED_ACCESS).length;
    if (unauthorizedAccess > 0) {
      recommendations.push('Review access controls and user permissions');
    }
    
    return recommendations;
  }
}

// Global security monitor instance
export const securityMonitor = new SecurityMonitor();

// Export utilities
export default {
  SecurityMonitor,
  securityMonitor,
  SECURITY_EVENTS
};
