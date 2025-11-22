/**
 * Performance Optimization Utilities
 * Centralized performance optimization functions for the HVC application
 */

// Debounce function for search inputs and API calls
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle function for scroll events and frequent updates
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Memoization for expensive calculations
export const memoize = (fn) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

// API call optimization with caching
export class APICache {
  constructor(ttl = 300000) { // 5 minutes default TTL
    this.cache = new Map();
    this.ttl = ttl;
  }

  set(key, value) {
    this.cache.set(key, {
      value,
      timestamp: Date.now()
    });
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  clear() {
    this.cache.clear();
  }

  delete(key) {
    this.cache.delete(key);
  }
}

// Global API cache instance
export const apiCache = new APICache();

// Optimized fetch with caching and retry logic
export const optimizedFetch = async (url, options = {}, cacheKey = null, retries = 3) => {
  // Check cache first if cacheKey is provided
  if (cacheKey) {
    const cached = apiCache.get(cacheKey);
    if (cached) {
      console.log(`🚀 Cache hit for ${url}`);
      return cached;
    }
  }

  let lastError;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Cache successful responses
      if (cacheKey && data.success !== false) {
        apiCache.set(cacheKey, data);
      }

      return data;
    } catch (error) {
      lastError = error;
      console.warn(`API call attempt ${attempt} failed for ${url}:`, error.message);
      
      if (attempt < retries) {
        // Exponential backoff
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
};

// Batch API calls to reduce network requests
export const batchAPICalls = async (calls) => {
  const results = await Promise.allSettled(calls);
  return results.map((result, index) => ({
    index,
    success: result.status === 'fulfilled',
    data: result.status === 'fulfilled' ? result.value : null,
    error: result.status === 'rejected' ? result.reason : null
  }));
};

// Virtual scrolling helper for large lists
export const getVisibleItems = (items, scrollTop, itemHeight, containerHeight) => {
  const startIndex = Math.floor(scrollTop / itemHeight);
  const endIndex = Math.min(
    startIndex + Math.ceil(containerHeight / itemHeight) + 1,
    items.length
  );
  
  return {
    items: items.slice(startIndex, endIndex),
    startIndex,
    endIndex,
    totalHeight: items.length * itemHeight
  };
};

// Image lazy loading helper
export const lazyLoadImage = (imgElement, src) => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.src = src;
        observer.unobserve(entry.target);
      }
    });
  });
  
  observer.observe(imgElement);
};

// Performance monitoring
export const performanceMonitor = {
  marks: new Map(),
  
  start(name) {
    this.marks.set(name, performance.now());
  },
  
  end(name) {
    const startTime = this.marks.get(name);
    if (startTime) {
      const duration = performance.now() - startTime;
      console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
      this.marks.delete(name);
      return duration;
    }
    return 0;
  },
  
  measure(name, fn) {
    this.start(name);
    const result = fn();
    this.end(name);
    return result;
  }
};

// Component optimization helpers
export const shouldComponentUpdate = (prevProps, nextProps, keys) => {
  return keys.some(key => prevProps[key] !== nextProps[key]);
};

// Bundle size optimization - dynamic imports
export const dynamicImport = (importFn) => {
  return React.lazy(importFn);
};

// Memory cleanup helper
export const cleanup = {
  intervals: new Set(),
  timeouts: new Set(),
  
  addInterval(id) {
    this.intervals.add(id);
  },
  
  addTimeout(id) {
    this.timeouts.add(id);
  },
  
  clearAll() {
    this.intervals.forEach(id => clearInterval(id));
    this.timeouts.forEach(id => clearTimeout(id));
    this.intervals.clear();
    this.timeouts.clear();
  }
};

// Export all utilities
const performanceUtils = {
  debounce,
  throttle,
  memoize,
  APICache,
  apiCache,
  optimizedFetch,
  batchAPICalls,
  getVisibleItems,
  lazyLoadImage,
  performanceMonitor,
  shouldComponentUpdate,
  dynamicImport,
  cleanup
};

export default performanceUtils;
