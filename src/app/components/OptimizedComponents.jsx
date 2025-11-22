/**
 * Optimized Components with Lazy Loading and Code Splitting
 * Provides lazy-loaded components for better performance
 */

import React, { Suspense, lazy } from 'react';

// Loading component for Suspense fallback
const LoadingSpinner = ({ size = 'medium', text = 'Loading...' }) => (
  <div className="flex items-center justify-center p-4">
    <div className="text-center">
      <div className={`animate-spin rounded-full border-b-2 border-blue-600 mx-auto mb-2 ${
        size === 'small' ? 'h-6 w-6' : 
        size === 'large' ? 'h-12 w-12' : 
        'h-8 w-8'
      }`}></div>
      <p className="text-sm text-gray-600">{text}</p>
    </div>
  </div>
);

// Lazy load heavy components
export const LazyDashboard = lazy(() => import('../components/Dashboard/page'));
export const LazyDoctors = lazy(() => import('../components/Doctors/page'));
export const LazySchedule = lazy(() => import('../components/Schedule/page'));
export const LazyThumbnail = lazy(() => import('../thumbnail/page'));
export const LazyReports = lazy(() => import('../components/Reports/page'));
export const LazyTrends = lazy(() => import('../components/Trends/page'));
export const LazyEmployeeData = lazy(() => import('../components/Employee Weekly Data/page'));
export const LazyRolesPermission = lazy(() => import('../components/Roles&Permission/page'));

// Wrapper components with Suspense
export const DashboardPage = () => (
  <Suspense fallback={<LoadingSpinner text="Loading Dashboard..." />}>
    <LazyDashboard />
  </Suspense>
);

export const DoctorsPage = () => (
  <Suspense fallback={<LoadingSpinner text="Loading Doctors..." />}>
    <LazyDoctors />
  </Suspense>
);

export const SchedulePage = () => (
  <Suspense fallback={<LoadingSpinner text="Loading Schedule..." />}>
    <LazySchedule />
  </Suspense>
);

export const ThumbnailPage = () => (
  <Suspense fallback={<LoadingSpinner text="Loading Thumbnails..." />}>
    <LazyThumbnail />
  </Suspense>
);

export const ReportsPage = () => (
  <Suspense fallback={<LoadingSpinner text="Loading Reports..." />}>
    <LazyReports />
  </Suspense>
);

export const TrendsPage = () => (
  <Suspense fallback={<LoadingSpinner text="Loading Trends..." />}>
    <LazyTrends />
  </Suspense>
);

export const EmployeeDataPage = () => (
  <Suspense fallback={<LoadingSpinner text="Loading Employee Data..." />}>
    <LazyEmployeeData />
  </Suspense>
);

export const RolesPermissionPage = () => (
  <Suspense fallback={<LoadingSpinner text="Loading Roles & Permissions..." />}>
    <LazyRolesPermission />
  </Suspense>
);

// Optimized Modal Component
export const OptimizedModal = ({ isOpen, onClose, children, title, size = 'medium' }) => {
  if (!isOpen) return null;

  const sizeClasses = {
    small: 'max-w-md',
    medium: 'max-w-2xl',
    large: 'max-w-4xl',
    xlarge: 'max-w-6xl'
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose}></div>
        <div className={`relative bg-white rounded-lg shadow-xl w-full ${sizeClasses[size]} max-h-[90vh] overflow-y-auto`}>
          <div className="flex items-center justify-between p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

// Optimized Table Component with Virtual Scrolling
export const OptimizedTable = ({ 
  data, 
  columns, 
  pageSize = 10, 
  onPageChange,
  loading = false,
  emptyMessage = 'No data available'
}) => {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [sortField, setSortField] = React.useState(null);
  const [sortDirection, setSortDirection] = React.useState('asc');

  const totalPages = Math.ceil(data.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentData = data.slice(startIndex, endIndex);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedData = React.useMemo(() => {
    if (!sortField) return currentData;
    
    return [...currentData].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [currentData, sortField, sortDirection]);

  if (loading) {
    return <LoadingSpinner text="Loading table data..." />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                  column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''
                }`}
                onClick={column.sortable ? () => handleSort(column.key) : undefined}
              >
                <div className="flex items-center gap-1">
                  {column.label}
                  {column.sortable && sortField === column.key && (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-4 text-center text-gray-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sortedData.map((row, index) => (
              <tr key={row.id || index} className="hover:bg-gray-50">
                {columns.map((column) => (
                  <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-3 bg-gray-50 border-t">
          <div className="text-sm text-gray-700">
            Showing {startIndex + 1} to {Math.min(endIndex, data.length)} of {data.length} results
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-3 py-1 text-sm text-gray-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Optimized Search Component
export const OptimizedSearch = ({ 
  onSearch, 
  placeholder = 'Search...', 
  debounceMs = 300,
  loading = false 
}) => {
  const [query, setQuery] = React.useState('');
  
  const debouncedSearch = React.useMemo(
    () => debounce((searchQuery) => {
      onSearch(searchQuery);
    }, debounceMs),
    [onSearch, debounceMs]
  );

  React.useEffect(() => {
    debouncedSearch(query);
  }, [query, debouncedSearch]);

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        placeholder={placeholder}
      />
      {loading && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
          <div className="animate-spin h-4 w-4 border-b-2 border-blue-600 rounded-full"></div>
        </div>
      )}
    </div>
  );
};

export default {
  DashboardPage,
  DoctorsPage,
  SchedulePage,
  ThumbnailPage,
  ReportsPage,
  TrendsPage,
  EmployeeDataPage,
  RolesPermissionPage,
  OptimizedModal,
  OptimizedTable,
  OptimizedSearch,
  LoadingSpinner
};
