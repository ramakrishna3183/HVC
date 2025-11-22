/**
 * Performance Monitoring Dashboard
 * Real-time performance monitoring and optimization tools
 */

import React, { useState, useEffect, useCallback } from 'react';
import { performanceMonitor } from '../utils/performanceOptimizations';

const PerformanceDashboard = () => {
  const [metrics, setMetrics] = useState({
    pageLoadTime: 0,
    apiResponseTime: 0,
    renderTime: 0,
    memoryUsage: 0,
    bundleSize: 0,
    cacheHitRate: 0
  });
  
  const [performanceEntries, setPerformanceEntries] = useState([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Monitor Core Web Vitals
  const monitorWebVitals = useCallback(() => {
    if (typeof window === 'undefined') return;

    // First Contentful Paint (FCP)
    const fcpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          setMetrics(prev => ({ ...prev, fcp: entry.startTime }));
        }
      }
    });
    fcpObserver.observe({ entryTypes: ['paint'] });

    // Largest Contentful Paint (LCP)
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      setMetrics(prev => ({ ...prev, lcp: lastEntry.startTime }));
    });
    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

    // Cumulative Layout Shift (CLS)
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
          setMetrics(prev => ({ ...prev, cls: clsValue }));
        }
      }
    });
    clsObserver.observe({ entryTypes: ['layout-shift'] });

    // First Input Delay (FID)
    const fidObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        setMetrics(prev => ({ ...prev, fid: entry.processingStart - entry.startTime }));
      }
    });
    fidObserver.observe({ entryTypes: ['first-input'] });

    return () => {
      fcpObserver.disconnect();
      lcpObserver.disconnect();
      clsObserver.disconnect();
      fidObserver.disconnect();
    };
  }, []);

  // Monitor memory usage
  const monitorMemory = useCallback(() => {
    if (typeof window === 'undefined' || !window.performance.memory) return;

    const memory = window.performance.memory;
    setMetrics(prev => ({
      ...prev,
      memoryUsage: Math.round(memory.usedJSHeapSize / 1024 / 1024), // MB
      memoryLimit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024) // MB
    }));
  }, []);

  // Monitor API performance
  const monitorAPI = useCallback(() => {
    if (typeof window === 'undefined') return;

    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name.includes('/api/')) {
          const apiTime = entry.responseEnd - entry.requestStart;
          setPerformanceEntries(prev => [
            ...prev.slice(-9), // Keep last 10 entries
            {
              name: entry.name,
              duration: Math.round(apiTime),
              timestamp: new Date().toLocaleTimeString(),
              size: entry.transferSize || 0
            }
          ]);
        }
      }
    });
    observer.observe({ entryTypes: ['resource'] });

    return () => observer.disconnect();
  }, []);

  // Start monitoring
  useEffect(() => {
    if (!isMonitoring) return;

    const cleanupWebVitals = monitorWebVitals();
    const cleanupAPI = monitorAPI();

    const memoryInterval = setInterval(monitorMemory, 1000);

    return () => {
      cleanupWebVitals?.();
      cleanupAPI?.();
      clearInterval(memoryInterval);
    };
  }, [isMonitoring, monitorWebVitals, monitorAPI, monitorMemory]);

  // Get performance score
  const getPerformanceScore = useCallback(() => {
    let score = 100;
    
    // Deduct points for poor metrics
    if (metrics.fcp > 1800) score -= 20; // FCP should be < 1.8s
    if (metrics.lcp > 2500) score -= 25; // LCP should be < 2.5s
    if (metrics.fid > 100) score -= 20; // FID should be < 100ms
    if (metrics.cls > 0.1) score -= 15; // CLS should be < 0.1
    if (metrics.memoryUsage > 50) score -= 10; // Memory should be < 50MB
    
    return Math.max(0, score);
  }, [metrics]);

  const score = getPerformanceScore();
  const scoreColor = score >= 90 ? 'text-green-600' : score >= 70 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Performance Dashboard</h2>
        <div className="flex items-center gap-4">
          <div className={`text-2xl font-bold ${scoreColor}`}>
            {score}/100
          </div>
          <button
            onClick={() => setIsMonitoring(!isMonitoring)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isMonitoring 
                ? 'bg-red-500 text-white hover:bg-red-600' 
                : 'bg-green-500 text-white hover:bg-green-600'
            }`}
          >
            {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          </button>
        </div>
      </div>

      {/* Core Web Vitals */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-blue-800">First Contentful Paint</h3>
          <p className="text-2xl font-bold text-blue-600">
            {metrics.fcp ? `${Math.round(metrics.fcp)}ms` : 'N/A'}
          </p>
          <p className="text-xs text-blue-600">
            {metrics.fcp && metrics.fcp < 1800 ? '✅ Good' : '⚠️ Needs improvement'}
          </p>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-green-800">Largest Contentful Paint</h3>
          <p className="text-2xl font-bold text-green-600">
            {metrics.lcp ? `${Math.round(metrics.lcp)}ms` : 'N/A'}
          </p>
          <p className="text-xs text-green-600">
            {metrics.lcp && metrics.lcp < 2500 ? '✅ Good' : '⚠️ Needs improvement'}
          </p>
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-yellow-800">First Input Delay</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {metrics.fid ? `${Math.round(metrics.fid)}ms` : 'N/A'}
          </p>
          <p className="text-xs text-yellow-600">
            {metrics.fid && metrics.fid < 100 ? '✅ Good' : '⚠️ Needs improvement'}
          </p>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-purple-800">Cumulative Layout Shift</h3>
          <p className="text-2xl font-bold text-purple-600">
            {metrics.cls ? metrics.cls.toFixed(3) : 'N/A'}
          </p>
          <p className="text-xs text-purple-600">
            {metrics.cls && metrics.cls < 0.1 ? '✅ Good' : '⚠️ Needs improvement'}
          </p>
        </div>
      </div>

      {/* Memory Usage */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-800">Memory Usage</h3>
          <p className="text-2xl font-bold text-gray-600">
            {metrics.memoryUsage}MB
          </p>
          {metrics.memoryLimit && (
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${(metrics.memoryUsage / metrics.memoryLimit) * 100}%` }}
              ></div>
            </div>
          )}
        </div>

        <div className="bg-indigo-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-indigo-800">Bundle Size</h3>
          <p className="text-2xl font-bold text-indigo-600">
            {metrics.bundleSize ? `${metrics.bundleSize}KB` : 'Calculating...'}
          </p>
          <p className="text-xs text-indigo-600">
            Optimized with code splitting
          </p>
        </div>
      </div>

      {/* API Performance */}
      <div className="bg-white border rounded-lg">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-800">API Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Endpoint</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Size</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {performanceEntries.map((entry, index) => (
                <tr key={index}>
                  <td className="px-4 py-2 text-sm text-gray-900">
                    {entry.name.split('/').pop()}
                  </td>
                  <td className="px-4 py-2 text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${
                      entry.duration < 100 ? 'bg-green-100 text-green-800' :
                      entry.duration < 500 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {entry.duration}ms
                    </span>
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-600">
                    {entry.size > 0 ? `${Math.round(entry.size / 1024)}KB` : 'N/A'}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-600">
                    {entry.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Tips */}
      <div className="mt-6 bg-blue-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">Performance Tips</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Use React.memo() for components that don't need frequent re-renders</li>
          <li>• Implement code splitting with React.lazy() for large components</li>
          <li>• Use useCallback() and useMemo() to prevent unnecessary calculations</li>
          <li>• Optimize images with Next.js Image component</li>
          <li>• Enable compression and caching headers</li>
          <li>• Monitor bundle size and remove unused dependencies</li>
        </ul>
      </div>
    </div>
  );
};

export default PerformanceDashboard;
