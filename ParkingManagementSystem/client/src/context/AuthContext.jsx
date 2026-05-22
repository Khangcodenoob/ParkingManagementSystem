import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import authApi from "../api/authApi";
import { tokenStorage } from "../utils/token";

const AuthContext = createContext(null);

const normalizeRole = (value) => {
  if (!value) return "Staff";
  const role = String(value).toLowerCase();
  return role.includes("admin") ? "Admin" : "Staff";
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(tokenStorage.getToken());
  const [user, setUser] = useState(tokenStorage.getUser());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      try {
        const decoded = jwtDecode(token);
        const roleClaim =
          decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
          decoded.role;
        const mappedUser = {
          username: decoded.unique_name || decoded.sub || "unknown",
          fullName: decoded.unique_name || "Người dùng",
          role: normalizeRole(roleClaim),
        };
        setUser(mappedUser);
        tokenStorage.setUser(mappedUser);
      } catch {
        tokenStorage.clearAll();
        setToken(null);
        setUser(null);
      }
    }
  }, [token, user]);

  const login = async (payload) => {
    setLoading(true);
    try {
      const data = await authApi.login(payload);
      const authToken = data?.token || data?.accessToken;
      if (!authToken) throw new Error("Không nhận được token");

      const mappedUser = {
        username: data?.username || payload.username,
        fullName: data?.fullName || data?.username || payload.username,
        role: normalizeRole(data?.role),
      };

      tokenStorage.setToken(authToken);
      tokenStorage.setUser(mappedUser);
      setToken(authToken);
      setUser(mappedUser);
      return mappedUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    tokenStorage.clearAll();
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token),
      isAdmin: user?.role === "Admin",
      login,
      logout,
    }),
    [loading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
