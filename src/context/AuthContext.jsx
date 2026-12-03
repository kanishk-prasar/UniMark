import { createContext, useContext, useState, useEffect } from 'react';
import { validateStudentCredentials } from '../data/students';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('unimark_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('unimark_user');
      }
    }
    setLoading(false);
  }, []);

  /**
   * Login with Registration Number and Password
   * Validates against pre-registered student database
   */
  const login = async (registrationNumber, password) => {
    setLoading(true);
    try {
      // Validate against pre-registered students
      const student = validateStudentCredentials(registrationNumber, password);

      if (!student) {
        throw new Error('Invalid registration number or password');
      }

      // Check for custom passwords in localStorage
      const customPasswords = JSON.parse(localStorage.getItem('unimark_custom_passwords') || '{}');
      if (customPasswords[registrationNumber]) {
        // User has changed their password
        if (customPasswords[registrationNumber] !== password) {
          throw new Error('Invalid registration number or password');
        }
      }

      // Create session user object (without password)
      const { password: _, ...userWithoutPassword } = student;
      const sessionUser = {
        ...userWithoutPassword,
        studentId: student.registrationNumber, // Map registrationNumber to studentId for compatibility
      };
      
      setUser(sessionUser);
      localStorage.setItem('unimark_user', JSON.stringify(sessionUser));
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Change Password
   * Updates password for authenticated user
   */
  const changePassword = async (currentPassword, newPassword) => {
    if (!user) {
      throw new Error('No user logged in');
    }

    setLoading(true);
    try {
      // Verify current password
      const student = validateStudentCredentials(user.registrationNumber, currentPassword);
      
      // Check custom passwords
      const customPasswords = JSON.parse(localStorage.getItem('unimark_custom_passwords') || '{}');
      const hasCustomPassword = !!customPasswords[user.registrationNumber];
      
      if (hasCustomPassword) {
        if (customPasswords[user.registrationNumber] !== currentPassword) {
          throw new Error('Current password is incorrect');
        }
      } else if (!student) {
        throw new Error('Current password is incorrect');
      }

      // Validate new password
      if (newPassword.length < 6) {
        throw new Error('New password must be at least 6 characters');
      }

      // Store new password
      customPasswords[user.registrationNumber] = newPassword;
      localStorage.setItem('unimark_custom_passwords', JSON.stringify(customPasswords));

      return { success: true, message: 'Password changed successfully' };
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('unimark_user');
  };

  const value = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    changePassword,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
