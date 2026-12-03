import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { rentalStore } from '../../utils/store';
import { useState, useEffect } from 'react';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);

  const ownerRegNo = user?.registrationNumber || user?.studentId;

  // Poll for incoming rental request badge
  useEffect(() => {
    if (!isAuthenticated || !ownerRegNo) return;

    const refresh = () =>
      setPendingCount(rentalStore.pendingCountForOwner(ownerRegNo));

    refresh();
    const interval = setInterval(refresh, 5000);
    return () => clearInterval(interval);
  }, [isAuthenticated, ownerRegNo]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:block bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">U</span>
              </div>
              <span className="text-xl font-bold text-slate-900">UniMark</span>
            </Link>

            {/* Center Navigation */}
            {isAuthenticated && (
              <div className="flex space-x-8">
                <Link
                  to="/give"
                  className="text-slate-700 hover:text-primary font-medium transition-colors"
                >
                  Give (Lend)
                </Link>
                <Link
                  to="/take"
                  className="text-slate-700 hover:text-primary font-medium transition-colors"
                >
                  Take (Borrow)
                </Link>
              </div>
            )}

            {/* Right Navigation */}
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile?tab=give"
                    className="relative text-slate-700 hover:text-primary font-medium transition-colors"
                  >
                    My Profile
                    {pendingCount > 0 && (
                      <span className="absolute -top-2 -right-3 inline-flex items-center justify-center w-5 h-5 bg-red-500 text-white text-xs rounded-full">
                        {pendingCount}
                      </span>
                    )}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="btn-secondary"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className="btn-primary">
                  Student Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      {isAuthenticated && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50">
          <div className="flex justify-around items-center h-16">
            <Link
              to="/"
              className="flex flex-col items-center justify-center space-y-1 text-slate-600 hover:text-primary transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="text-xs font-medium">Home</span>
            </Link>

            <Link
              to="/give"
              className="flex flex-col items-center justify-center space-y-1 text-slate-600 hover:text-primary transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-xs font-medium">Give</span>
            </Link>

            <Link
              to="/take"
              className="flex flex-col items-center justify-center space-y-1 text-slate-600 hover:text-primary transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="text-xs font-medium">Take</span>
            </Link>

            {/* Profile with notification badge */}
            <Link
              to="/profile?tab=give"
              className="relative flex flex-col items-center justify-center space-y-1 text-slate-600 hover:text-primary transition-colors"
            >
              <div className="relative">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-4 h-4 bg-red-500 text-white text-xs rounded-full">
                    {pendingCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">Profile</span>
            </Link>
          </div>
        </nav>
      )}
    </>
  );
};

export default Navbar;
