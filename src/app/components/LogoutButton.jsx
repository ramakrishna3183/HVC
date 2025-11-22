'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { trackLogout, getCurrentSessionInfo, getSessionDataForLogout } from '../utils/activityTracker';

const LogoutButton = ({ className = '', children }) => {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    // Set loading state immediately for visual feedback
    setIsLoggingOut(true);
    
    try {
      // Collect session data BEFORE clearing storage (non-blocking)
      let sessionInfo = null;
      let sessionData = null;
      
      try {
        sessionInfo = getCurrentSessionInfo();
        sessionData = getSessionDataForLogout();
        console.log('📊 Collected session data for logout tracking:', {
          userId: sessionInfo?.currentUser?.userId,
          username: sessionInfo?.currentUser?.username,
          sessionDuration: sessionData?.sessionDuration,
          totalActivities: sessionData?.totalActivities
        });
      } catch (error) {
        console.warn('⚠️ Failed to collect session data:', error);
      }
      
      // Clear storage immediately for faster logout
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user');
        localStorage.removeItem('isLoggedIn');
        sessionStorage.clear();
      }
      
      // Sign out immediately (non-blocking)
      signOut({ 
        redirect: false,
        callbackUrl: '/login'
      }).catch(error => {
        console.warn('⚠️ SignOut error:', error);
      });
      
      // Redirect to login page immediately (don't wait for signOut)
      router.push('/login');
      
      // Track logout activity with collected session data (completely non-blocking)
      if (sessionInfo?.currentUser?.userId && sessionData) {
        // Use setTimeout to make it completely non-blocking
        setTimeout(() => {
          trackLogout(sessionInfo.currentUser.userId, sessionInfo.currentUser.username, sessionData).catch(error => {
            console.warn('⚠️ Failed to track logout activity:', error);
          });
        }, 0);
        console.log('✅ Logout activity tracking initiated (non-blocking)');
      } else {
        console.warn('⚠️ No session data available for logout tracking');
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Even if there's an error, try to redirect
      try {
        router.push('/login');
      } catch (redirectError) {
        console.error('Redirect error:', redirectError);
      }
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoggingOut}
      className={`flex items-center gap-2 px-3 sm:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm sm:text-base disabled:bg-red-400 disabled:cursor-not-allowed ${className}`}
    >
      {isLoggingOut ? (
        <>
          <svg className="animate-spin w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span className="hidden sm:inline">Logging out...</span>
          <span className="sm:hidden">...</span>
        </>
      ) : (
        children || (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden sm:inline">Logout</span>
            <span className="sm:hidden">Exit</span>
          </>
        )
      )}
    </button>
  );
};

export default LogoutButton;
