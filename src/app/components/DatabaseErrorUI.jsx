"use client";

import React from 'react';

const DatabaseErrorUI = ({ errorMessage }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center p-6 sm:p-8 bg-white rounded-lg shadow-lg max-w-md w-full">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
          <svg className="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Database Initializing</h1>
        <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">
          The system is currently setting up the database. This may take a few moments.
        </p>
        
        <div className="space-y-3">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            🔄 Refresh Page
          </button>
          
          <a
            href="/login"
            className="block w-full bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-center"
          >
            Try Login
          </a>
        </div>
        
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-800 mb-2">What&apos;s happening?</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Database connection is being established</li>
            <li>• Collections and indexes are being created</li>
            <li>• Default data is being populated</li>
            <li>• This is normal on first startup</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DatabaseErrorUI;
