/**
 * Optimized Data Loading Hook
 * Provides efficient data loading with caching, error handling, and performance monitoring
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { optimizedFetch, debounce, performanceMonitor } from './performanceOptimizations';

// Custom hook for optimized data fetching
export const useOptimizedData = (url, options = {}, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  
  const cacheKey = options.cacheKey || url;
  const retries = options.retries || 3;
  const refreshInterval = options.refreshInterval || null;
  
  const intervalRef = useRef(null);
  const mountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    
    try {
      setLoading(true);
      setError(null);
      
      performanceMonitor.start(`fetch-${cacheKey}`);
      
      const result = await optimizedFetch(url, options, cacheKey, retries);
      
      if (mountedRef.current) {
        setData(result);
        setLastUpdated(new Date());
      }
      
      performanceMonitor.end(`fetch-${cacheKey}`);
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message);
        console.error(`Error fetching data from ${url}:`, err);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [url, cacheKey, retries, ...dependencies]);

  // Debounced refresh function
  const debouncedRefresh = useCallback(
    debounce(() => {
      fetchData();
    }, 300),
    [fetchData]
  );

  useEffect(() => {
    mountedRef.current = true;
    fetchData();

    // Set up auto-refresh if specified
    if (refreshInterval && refreshInterval > 0) {
      intervalRef.current = setInterval(fetchData, refreshInterval);
    }

    return () => {
      mountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData, refreshInterval]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh: debouncedRefresh,
    refetch: fetchData
  };
};

// Hook for batch data loading
export const useBatchData = (requests) => {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBatch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      performanceMonitor.start('batch-fetch');
      
      const promises = requests.map(req => 
        optimizedFetch(req.url, req.options, req.cacheKey, req.retries)
      );
      
      const responses = await Promise.allSettled(promises);
      
      const batchResults = {};
      requests.forEach((req, index) => {
        const response = responses[index];
        batchResults[req.key] = {
          data: response.status === 'fulfilled' ? response.value : null,
          error: response.status === 'rejected' ? response.reason : null,
          success: response.status === 'fulfilled'
        };
      });
      
      setResults(batchResults);
      performanceMonitor.end('batch-fetch');
    } catch (err) {
      setError(err.message);
      console.error('Error in batch fetch:', err);
    } finally {
      setLoading(false);
    }
  }, [requests]);

  useEffect(() => {
    fetchBatch();
  }, [fetchBatch]);

  return {
    results,
    loading,
    error,
    refetch: fetchBatch
  };
};

// Hook for paginated data
export const usePaginatedData = (url, pageSize = 10) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    try {
      setLoading(true);
      setError(null);
      
      const response = await optimizedFetch(`${url}?page=${page}&limit=${pageSize}`, {}, `paginated-${url}-${page}`);
      
      if (response.success) {
        const newData = response.data || [];
        setData(prev => page === 1 ? newData : [...prev, ...newData]);
        setHasMore(newData.length === pageSize);
        setTotalCount(response.totalCount || 0);
        setPage(prev => prev + 1);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [url, page, pageSize, loading, hasMore]);

  const reset = useCallback(() => {
    setData([]);
    setPage(1);
    setHasMore(true);
    setError(null);
  }, []);

  useEffect(() => {
    reset();
    loadMore();
  }, [url]);

  return {
    data,
    loading,
    error,
    hasMore,
    totalCount,
    loadMore,
    reset
  };
};

// Hook for real-time data with WebSocket-like behavior
export const useRealTimeData = (url, refreshInterval = 5000) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const intervalRef = useRef(null);
  const mountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;
    
    try {
      const result = await optimizedFetch(url, {}, `realtime-${url}`);
      
      if (mountedRef.current) {
        setData(result);
        setIsConnected(true);
        setError(null);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message);
        setIsConnected(false);
      }
    }
  }, [url]);

  useEffect(() => {
    mountedRef.current = true;
    fetchData();

    if (refreshInterval > 0) {
      intervalRef.current = setInterval(fetchData, refreshInterval);
    }

    return () => {
      mountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData, refreshInterval]);

  return {
    data,
    loading,
    error,
    isConnected,
    refresh: fetchData
  };
};

// Hook for form data with validation
export const useFormData = (initialData = {}) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const updateField = useCallback((name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  }, [errors]);

  const validateField = useCallback((name, validator) => {
    const error = validator(formData[name]);
    setErrors(prev => ({ ...prev, [name]: error }));
    return !error;
  }, [formData]);

  const validateForm = useCallback((validators) => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validators).forEach(field => {
      const error = validators[field](formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [formData]);

  const resetForm = useCallback(() => {
    setFormData(initialData);
    setErrors({});
    setTouched({});
  }, [initialData]);

  return {
    formData,
    errors,
    touched,
    updateField,
    validateField,
    validateForm,
    resetForm,
    setFormData
  };
};

const optimizedDataHooks = {
  useOptimizedData,
  useBatchData,
  usePaginatedData,
  useRealTimeData,
  useFormData
};

export default optimizedDataHooks;
