
import React from 'react'
import { auth } from './auth'
import { redirect } from 'next/navigation';
import Navbar from './navbar/navbar';
import AdminPage from './admin/page';
import UserLogin from './loginRegister/UserLogin';
import LandingPage from './components/LandingPage';
import DatabaseErrorUI from './components/DatabaseErrorUI';

// Force dynamic rendering since we use auth() which requires headers
export const dynamic = 'force-dynamic';

const HomePage = async () => {
  let session;
  let dbError = null;

  try {
    // Try to get the session
    session = await auth();
    console.log("Session check successful:", session ? "YES" : "NO");
    if (session) {
      console.log("Session details:", {
        role: session?.user?.role || session?.role,
        username: session?.user?.username || session?.username
      });
    }
  } catch (error) {
    console.error("Session check failed:", error);
    dbError = error.message;
  }

  // If no session and there's a database error, show a helpful message
  if (!session && dbError) {
    return <DatabaseErrorUI errorMessage={dbError} />;
  }

  // If no session or invalid session, show landing page first
  if (!session || !session.user || (!session.user.role && !session.role)) {
    console.log("No valid session found, showing landing page");
    return <LandingPage />;
  }

  // Get role and username from session
  const userRole = session.user?.role || session.role;
  const username = session.user?.username || session.username;

  console.log("User authenticated - Role:", userRole, "Username:", username);

  // If user is authenticated, show appropriate content
  if (userRole === 'user') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar username={username} />
        <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3 sm:mb-4">Welcome to Home Page</h1>
          <p className="text-gray-600 text-sm sm:text-base">Hello, {username}! You are logged in as a user.</p>
        </div>
      </div>
    );
  }

  if (userRole === 'admin') {
    return <AdminPage />;
  }

  // If role is neither user nor admin, show landing page
  console.log("Invalid role detected, showing landing page");
  return <LandingPage />;
}

export default HomePage