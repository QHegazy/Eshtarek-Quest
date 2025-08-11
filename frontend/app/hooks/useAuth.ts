import { useState, useEffect, createContext, useContext } from "react";
import type { User } from "~/types/auth";
import { authService } from "~/services/authService";
import decodeJwt from "~/utils/userData";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (data: any) => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function useAuthState() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check auth state on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = localStorage.getItem("user");
        if (userData) {
          // If we have user data, verify the token is still valid
          const result = await authService.refreshToken();
          if (!result) {
            // Token refresh failed, clear auth
            setUser(null);
          } else {
            // Token is valid, set user
            const parsedUser = JSON.parse(userData);
            setUser(parsedUser);
          }
        }
      } catch (error) {
        console.error("Auth check error:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const result = await authService.login({ email, password });
      if (result !== "login" && result.access) {
        setUser(result.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  const register = async (data: any): Promise<boolean> => {
    try {
      const result = await authService.register(data);
      if (result !== "register" && result.access) {
        setUser(result.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Registration error:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  return {
    user,
    isAuthenticated: !!user ,
    isLoading,
    login,
    logout,
    register,
  };
}
