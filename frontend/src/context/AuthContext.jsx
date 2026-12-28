import { useContext, useEffect, useState } from 'react';
import { AuthContext } from './contextInstances';
import {
  apiGet,
  apiPost,
  apiPut,
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from '../services/api';

// Map backend user fields (name, mobile) to the shape used by the React UI
function normalizeBackendUser(backendUser) {
  if (!backendUser) return null;
  return {
    id: backendUser.id,
    fullName: backendUser.name || '',
    name: backendUser.name || '',
    email: backendUser.email || '',
    phone: backendUser.mobile || '',
    mobile: backendUser.mobile || '',
    role: backendUser.role || 'user',
    status: 'Active',
  };
}

/**
 * AuthProvider connected to the Express + JWT backend (/api/auth/*).
 * Stores only the JWT token in localStorage and restores the user via GET /api/auth/me.
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(function () {
    return Boolean(getAuthToken());
  });
  const [sessionExpired, setSessionExpired] = useState(false);

  // Restore logged-in user on page load / refresh
  useEffect(function () {
    const token = getAuthToken();
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    let isMounted = true;

    async function restoreSession() {
      try {
        const data = await apiGet('/auth/me');
        if (!isMounted) return;

        setCurrentUser(normalizeBackendUser(data.user));
        setSessionExpired(false);
      } catch (error) {
        if (!isMounted) return;
        if (error.status === 401 || error.status === 404) {
          clearAuthToken();
          setCurrentUser(null);
          setSessionExpired(true);
        }
      } finally {
        if (isMounted) {
          setIsAuthLoading(false);
        }
      }
    }

    restoreSession();

    return function () {
      isMounted = false;
    };
  }, []);

  async function register({ fullName, email, phone, password }) {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const regData = await apiPost('/auth/register', {
        name: fullName.trim(),
        email: cleanEmail,
        mobile: phone.trim(),
        password: password,
      });

      // Automatically log in after registration to receive a JWT token
      const loginData = await apiPost('/auth/login', {
        email: cleanEmail,
        password: password,
      });

      setAuthToken(loginData.token);
      const safeUser = normalizeBackendUser(loginData.user || regData.user);
      setCurrentUser(safeUser);
      setSessionExpired(false);

      return {
        success: true,
        user: safeUser,
        message: regData.message || 'Registration successful',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Registration failed. Please try again.',
      };
    }
  }

  async function login(email, password) {
    try {
      const data = await apiPost('/auth/login', {
        email: email.trim().toLowerCase(),
        password: password,
      });

      setAuthToken(data.token);
      const safeUser = normalizeBackendUser(data.user);

      setCurrentUser(safeUser);
      setSessionExpired(false);

      return {
        success: true,
        user: safeUser,
        message: `Signed in as ${safeUser.fullName}!`,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error.message ||
          'Invalid email or password. Please check your credentials and try again.',
      };
    }
  }

  async function logout() {
    clearAuthToken();
    setCurrentUser(null);
    setSessionExpired(false);
  }

  async function updateProfile(updatedFields) {
    if (!currentUser) {
      return { success: false, error: 'Please sign in first.' };
    }

    try {
      const nextName = (updatedFields.fullName || currentUser.fullName || '').trim();
      const nextMobile = (updatedFields.phone || currentUser.phone || '').trim();

      const data = await apiPut('/auth/profile', {
        name: nextName,
        mobile: nextMobile,
      });

      const updatedUser = {
        ...currentUser,
        ...updatedFields,
        ...normalizeBackendUser(data.user),
      };

      setCurrentUser(updatedUser);

      return {
        success: true,
        user: updatedUser,
        message: data.message || 'Your profile details have been updated.',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Failed to update profile.',
      };
    }
  }

  async function updatePassword() {
    return {
      success: false,
      error: 'Password updates are not yet supported by the backend API.',
    };
  }

  async function deleteAccount() {
    return {
      success: false,
      error: 'Account deletion is not yet supported by the backend API.',
    };
  }

  const contextValue = {
    currentUser,
    isAuthenticated: Boolean(currentUser),
    isAuthLoading,
    sessionExpired,
    login,
    register,
    logout,
    updateProfile,
    updatePassword,
    deleteAccount,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
