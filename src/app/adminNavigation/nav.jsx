'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import LanguagesPage from '../components/Configure/Languages/page';
import DepartmentsPage from '../components/Configure/Departments/page';
import QuestionBankPage from '../components/Configure/QuestionBank/page';
import DoctorsPage from '../components/Doctors/page';
import RolesPermissionPage from '../components/Roles&Permission/page';
import SchedulePage from '../components/Schedule/page';
import TrendsPage from '../components/Trends/page';
import ReportsPage from '../components/Reports/page';
import UsersPage from '../components/Employee Weekly Data/page';
import LogoutButton from '../components/LogoutButton';
import Image from 'next/image';
import './nav.css';

// Icon components
const DashboardIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
  </svg>
);

const RolesPermissionsIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    {/* User circle */}
    <path
      fillRule="evenodd"
      d="M10 2a4 4 0 100 8 4 4 0 000-8zm-6 14a6 6 0 1112 0H4z"
      clipRule="evenodd"
    />
    {/* Key shape for permissions */}
    <path d="M14.5 11.5a2.5 2.5 0 10-2.5 2.5h.5v1h1v1h1l1.5-1.5a2.5 2.5 0 00-1.5-3z" />
  </svg>
);


const ConfigureIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M11.3 1.046a1 1 0 00-2.6 0l-.25 1.004a1 1 0 01-1.516.61l-.848-.49a1 1 0 00-1.366.366l-.5.866a1 1 0 00.366 1.366l.848.49a1 1 0 01.61 1.516l-1.004.25a1 1 0 000 2.6l1.004.25a1 1 0 01.61 1.516l-.848.49a1 1 0 00-.366 1.366l.5.866a1 1 0 001.366.366l.848-.49a1 1 0 011.516.61l.25 1.004a1 1 0 002.6 0l.25-1.004a1 1 0 011.516-.61l.848.49a1 1 0 001.366-.366l.5-.866a1 1 0 00-.366-1.366l-.848-.49a1 1 0 01-.61-1.516l1.004-.25a1 1 0 000-2.6l-1.004-.25a1 1 0 01-.61-1.516l.848-.49a1 1 0 00.366-1.366l-.5-.866a1 1 0 00-1.366-.366l-.848.49a1 1 0 01-1.516-.61L11.3 1.046zM10 13a3 3 0 100-6 3 3 0 000 6z"
      clipRule="evenodd"
    />
  </svg>
);

const DoctorsIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    {/* User (doctor head + shoulders) */}
    <path
      fillRule="evenodd"
      d="M10 2a4 4 0 100 8 4 4 0 000-8zm-6 14a6 6 0 1112 0H4z"
      clipRule="evenodd"
    />
    {/* Medical cross */}
    <path d="M14 7h1V5h2V3h-2V1h-2v2h-2v2h2v2z" />
  </svg>
);

const ScheduleIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const TrendsIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M3 17a1 1 0 001 1h12a1 1 0 100-2H5.414l3.293-3.293a1 1 0 011.414 0L12 14.586l5.293-5.293a1 1 0 00-1.414-1.414L12 12.586l-1.879-1.879a3 3 0 00-4.242 0L3 13.586V17z"
      clipRule="evenodd"
    />
  </svg>
);

const ReportIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    {/* Document outline */}
    <path
      fillRule="evenodd"
      d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm2 6a1 1 0 011-1h3a1 1 0 110 2H9a1 1 0 01-1-1zm0 3a1 1 0 011-1h3a1 1 0 110 2H9a1 1 0 01-1-1zm0 3a1 1 0 011-1h3a1 1 0 110 2H9a1 1 0 01-1-1z"
      clipRule="evenodd"
    />
  </svg>
);

const EmployeeDataIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    {/* Multiple users icon */}
    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    <path d="M13 8a3 3 0 11-6 0 3 3 0 016 0zM7 8a3 3 0 100 6 3 3 0 000-6z" />
    <path d="M17 8a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);


const ChevronDownIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
  </svg>
);

const Navbar = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [configureOpen, setConfigureOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const { data: session } = useSession();
  const [activeContent, setActiveContent] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (session?.user) {
      setUser(session.user);
    }
  }, [session]);

  // Keep configure dropdown open when a sub-item is active
  useEffect(() => {
    if (['languages', 'departments', 'questionbank'].includes(activeContent)) {
      setConfigureOpen(true);
    }
  }, [activeContent]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
    { id: 'roles-permission', label: 'Roles & Permission', icon: RolesPermissionsIcon },
    { id: 'configure', label: 'configure', icon: ConfigureIcon, hasDropdown: true },
    { id: 'doctors', label: 'doctors', icon: DoctorsIcon },
    { id: 'schedule', label: 'schedule', icon: ScheduleIcon },
    { id: 'trends', label: 'trends', icon: TrendsIcon },
    { id: 'report', label: 'report', icon: ReportIcon },
    { id: 'employee-data', label: 'Employee Weekly Report', icon: EmployeeDataIcon },
  ];


  const routeToId = (path) => {
    if (!path) return 'dashboard';
    if (path.startsWith('/admin')) return 'dashboard';
    if (path.startsWith('/roles-permission')) return 'roles-permission';
    if (path.startsWith('/configure')) return 'configure';
    if (path.startsWith('/doctors')) return 'doctors';
    if (path.startsWith('/schedule')) return 'schedule';
    if (path.startsWith('/trends')) return 'trends';
    if (path.startsWith('/report')) return 'report';
    if (path.startsWith('/employee-data')) return 'employee-data';
    return 'dashboard';
  };

  // Update active item based on activeContent state
  const getActiveItem = () => {
    if (activeContent) {
      // If activeContent is a configure sub-item, return 'configure' as active
      if (['languages', 'departments', 'questionbank'].includes(activeContent)) {
        return 'configure';
      }
      return activeContent;
    }
    return routeToId(pathname);
  };

  const activeItem = getActiveItem();

  const activeClasses = 'bg-blue-100 text-blue-900 border-l-4 border-blue-600 active shadow-md';
  const inactiveClasses = 'text-gray-700 hover:bg-gray-100 hover:text-gray-900';

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleUserDropdown = () => {
    setIsUserDropdownOpen(!isUserDropdownOpen);
  };

  const clearCache = async () => {
    try {
      // Clear localStorage
      if (typeof window !== 'undefined') {
        localStorage.clear();
        sessionStorage.clear();
      }
      
      // Clear Next.js cache by reloading the page
      window.location.reload();
      
      // Show success message
      alert('Cache cleared successfully!');
    } catch (error) {
      console.error('Error clearing cache:', error);
      alert('Error clearing cache. Please try again.');
    }
  };

  const checkVersionUpdates = async () => {
    try {
      // Check for updates by fetching package.json or version info
      const response = await fetch('/api/version');
      if (response.ok) {
        const versionInfo = await response.json();
        alert(`Current Version: ${versionInfo.version}\nLast Updated: ${versionInfo.lastUpdated}`);
      } else {
        // Fallback version info
        alert('Current Version: 1.0.0\nLast Updated: ' + new Date().toLocaleDateString());
      }
    } catch (error) {
      console.error('Error checking version:', error);
      // Fallback version info
      alert('Current Version: 1.0.0\nLast Updated: ' + new Date().toLocaleDateString());
    }
  };

  // Close mobile menu and user dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobileMenuOpen && !event.target.closest('.sidebar') && !event.target.closest('.hamburger')) {
        setIsMobileMenuOpen(false);
      }
      if (isUserDropdownOpen && !event.target.closest('.user-dropdown')) {
        setIsUserDropdownOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener('click', handleClickOutside);
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const handleNavClick = (item) => {
    // Close mobile menu when navigating
    setIsMobileMenuOpen(false);
    
    if (item.hasDropdown) {
      if (item.id === 'configure') {
        // Don't toggle dropdown when clicking configure button - only chevron does that
        return;
      }
    } else if (item.id === 'dashboard') {
      setActiveContent(null);
    } else if (item.id === 'roles-permission') {
      setActiveContent('roles-permission');
    } else if (item.id === 'doctors') {
      setActiveContent('doctors');
    } else if (item.id === 'schedule') {
      setActiveContent('schedule');
    } else if (item.id === 'trends') {
      setActiveContent('trends');
    } else if (item.id === 'report') {
      setActiveContent('report');
    } else if (item.id === 'employee-data') {
      setActiveContent('employee-data');
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 light navbar-container">
      {/* Mobile Header */}
      <div className="mobile-header">
        <div className="flex items-center space-x-3">
          <Image
            src="/logo.png"
            alt="HVC Logo"
            width={32}
            height={32}
            className="w-8 h-8 object-contain"
            priority
          />
          <h1>HVC Portal</h1>
        </div>
        <div className="hamburger" onClick={toggleMobileMenu}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>

      {/* Sidebar */}
      <div className={`w-64 bg-gray-800 text-white sidebar ${isMobileMenuOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <Image
              src="/logo.png"
              alt="hvc logo"
              width={40}
              height={40}
              className="w-10 h-10 object-contain"
              priority
            />
            <h1 className="text-xl font-bold text-white"> HVC Portal</h1>
          </div>
        </div>

        {/* Navigation Items Container */}
        <div className="flex-1 flex flex-col">
          {/* Navigation Items */}
          <nav className="mt-6 flex-1">
            {navItems.map((item) => (
              <div key={item.id}>
                <button
                  onClick={() => handleNavClick(item)}
                  className={`w-full flex items-center justify-between px-6 py-3 text-left nav-item transition-all duration-200 ${
                    activeItem === item.id ? activeClasses : inactiveClasses
                  }`}
                  data-dropdown-open={item.hasDropdown && item.id === 'configure' ? configureOpen : false}
                >
                  <div className="flex items-center">
                    <item.icon />
                    <span className={`ml-3 font-medium ${activeItem === item.id ? 'text-blue-200' : 'text-gray-200'}`}>{item.label}</span>
                  </div>
                  {item.hasDropdown && (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfigureOpen(!configureOpen);
                      }}
                      className="chevron-button"
                    >
                      <ChevronDownIcon className="chevron-icon transition-transform duration-200" />
                    </div>
                  )}
                </button>
                
                {/* Dropdown items for Configure */}
                {item.id === 'configure' && (
                  <div className={`bg-gray-900 border-t border-gray-700 dropdown-content ${configureOpen ? 'open' : ''}`}>
                    <button 
                      onClick={() => { 
                        setActiveContent('languages'); 
                        setIsMobileMenuOpen(false);
                        // Keep dropdown open when navigating to a page
                      }} 
                      className={`dropdown-item transition-colors duration-200 ${activeContent === 'languages' ? 'bg-blue-900 text-blue-200' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                    >
                      <span className="dropdown-item-text font-medium">Languages</span>
                    </button>
                    <button 
                      onClick={() => { 
                        setActiveContent('departments'); 
                        setIsMobileMenuOpen(false);
                        // Keep dropdown open when navigating to a page
                      }} 
                      className={`dropdown-item transition-colors duration-200 ${activeContent === 'departments' ? 'bg-blue-900 text-blue-200' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                    >
                      <span className="dropdown-item-text font-medium">Departments</span>
                    </button>
                    <button 
                      onClick={() => { 
                        setActiveContent('questionbank'); 
                        setIsMobileMenuOpen(false);
                        // Keep dropdown open when navigating to a page
                      }} 
                      className={`dropdown-item transition-colors duration-200 ${activeContent === 'questionbank' ? 'bg-blue-900 text-blue-200' : 'text-gray-300 hover:bg-gray-700 hover:text-white'}`}
                    >
                      <span className="dropdown-item-text font-medium">Question Bank</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Logout Button - Fixed at bottom with proper spacing */}
          <div className="p-3 border-t border-gray-700 bg-gray-800">
            <LogoutButton className="logout-btn">
              <svg className="logout-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="logout-text">Logout</span>
            </LogoutButton>
          </div>
        </div>
      </div>

      

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col main-content">
        {/* Top Navigation Bar */}
        <div className="bg-white border-gray-200 shadow-lg border-b px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left Section */}
            <div className="flex items-center space-x-4">
              <h2 className="text-2xl font-bold text-gray-800">Welcome To HVC Portal</h2>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-4">
              {/* User Info - Desktop: Right side, Mobile: Left side */}
              <div className="flex items-center space-x-3 order-1 md:order-none relative">
                <span className="font-medium text-gray-700">
                  Admin
                </span>
                <div className="user-dropdown relative">
                  <button
                    onClick={toggleUserDropdown}
                    className="w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center avatar transition-colors duration-200 cursor-pointer shadow-lg"
                  >
                    <span className="text-white font-bold">
                      A
                    </span>
                  </button>
                  
                  {/* User Dropdown Menu */}
                  {isUserDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white border-gray-200 rounded-md shadow-xl border z-50">
                      <div className="py-1">
                        <button
                          onClick={() => {
                            clearCache();
                            setIsUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                        >
                          <div className="flex items-center">
                            <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Clear Cache
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            checkVersionUpdates();
                            setIsUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                        >
                          <div className="flex items-center">
                            <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Version Updates
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 bg-gray-50">
          {activeContent === 'languages' ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <LanguagesPage />
            </div>
          ) : activeContent === 'departments' ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <DepartmentsPage />
            </div>
          ) : activeContent === 'questionbank' ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <QuestionBankPage />
            </div>
          ) : activeContent === 'doctors' ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <DoctorsPage />
            </div>
          ) : activeContent === 'roles-permission' ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <RolesPermissionPage />
            </div>
          ) : activeContent === 'schedule' ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <SchedulePage />
            </div>
          ) : activeContent === 'trends' ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <TrendsPage />
            </div>
          ) : activeContent === 'report' ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <ReportsPage />
            </div>
          ) : activeContent === 'employee-data' ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <UsersPage />
            </div>
          ) : children ? (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              {children}
            </div>
          ) : (
            <div className="bg-white text-gray-900 rounded-lg shadow-lg p-6 min-h-[600px]">
              <h3 className="text-2xl font-bold mb-6 text-blue-700">Dashboard Content</h3>
              <div className="p-4 rounded-lg bg-gray-50">
                <p className="text-lg text-gray-700">
                  Welcome to the HVC Portal Dashboard. Select a menu item from the sidebar to get started.
                </p>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                    <h4 className="font-semibold mb-2 text-blue-700">Quick Actions</h4>
                    <p className="text-sm text-gray-600">Access frequently used features</p>
                  </div>
                  <div className="p-4 rounded-lg bg-green-50 border border-green-200">
                    <h4 className="font-semibold mb-2 text-green-700">Reports</h4>
                    <p className="text-sm text-gray-600">View analytics and reports</p>
                  </div>
                  <div className="p-4 rounded-lg bg-purple-50 border border-purple-200">
                    <h4 className="font-semibold mb-2 text-purple-700">Settings</h4>
                    <p className="text-sm text-gray-600">Configure system settings</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;