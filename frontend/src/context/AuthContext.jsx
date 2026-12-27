import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerPatientAccount,
  registerStaffAccount
} from "../services/auth.service";
const AuthContext = createContext(void 0);
function getDefaultDashboardRoute(role) {
  switch (role) {
    case "patient":
      return "/patient/dashboard";
    case "doctor":
      return "/doctor/dashboard";
    case "manager":
      return "/manager/dashboard";
  }
}
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);
  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);
  const login = useCallback(async (payload) => {
    const loggedInUser = await loginAccount(payload);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);
  const register = useCallback(async (payload) => {
    const registeredUser = await registerPatientAccount(payload);
    setUser(registeredUser);
    return registeredUser;
  }, []);
  const registerStaff = useCallback(async (payload) => {
    const registeredUser = await registerStaffAccount(payload);
    setUser(registeredUser);
    return registeredUser;
  }, []);
  const logout = useCallback(async () => {
    await logoutAccount();
    setUser(null);
  }, []);
  return <AuthContext.Provider
    value={{
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      registerStaff,
      logout,
      refreshUser
    }}
  >
      {children}
    </AuthContext.Provider>;
}
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
export {
  AuthProvider,
  getDefaultDashboardRoute,
  useAuth
};
