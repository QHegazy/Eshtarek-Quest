import type { LoginCredentials, RegisterForm, User } from "~/types/auth";
import decodeJwt from "~/utils/userData";

// Token refresh threshold in seconds (5 minutes before expiration)
const TOKEN_REFRESH_THRESHOLD = 5 * 60;

export class AuthService {
  private apiUrl =
    import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";
  private baseEndpoint = "/auth";
  private accessToken: string | null = null;
  private refreshPromise: Promise<string | null> | null = null;

  public async login(
    credentials: LoginCredentials
  ): Promise<{ user: User; access: string } | "login"> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/login/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(credentials),
        }
      );

      if (!response.ok) return "login";

      const responseData = await response.json();

      if (responseData.access) {
        this.accessToken = responseData.access;
        localStorage.setItem("access", responseData.access);
        const jwtData = decodeJwt(responseData.access);
        const userData = {
          ...responseData.user,
          role_level: jwtData.role_level,
          tenant_id: jwtData.tenant_id,
        };

        localStorage.setItem("user", JSON.stringify(userData));
        return { user: userData, access: responseData.access };
      }

      return "login";
    } catch (error) {
      console.error("Login error:", error);
      return "login";
    }
  }

  public async register(
    data: RegisterForm
  ): Promise<{ user: User; access: string } | "register"> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/register/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) return "register";

      const responseData = await response.json();

      if (responseData.access) {
        this.accessToken = responseData.access;
        const jwtData = decodeJwt(responseData.access);
        const userData = {
          ...responseData.user,
          role_level: jwtData.role_level,
          tenant_id: jwtData.tenant_id,
        };

        localStorage.setItem("access", responseData.access);
        localStorage.setItem("user", JSON.stringify(userData));
        return { user: userData, access: responseData.access };
      }

      return "register";
    } catch (error) {
      console.error("Register error:", error);
      return "register";
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const decoded = decodeJwt(token);
      if (!decoded?.exp) return true;
      // Check if token will expire within the threshold
      return decoded.exp < Date.now() / 1000 + TOKEN_REFRESH_THRESHOLD;
    } catch (error) {
      console.error("Token validation error:", error);
      return true;
    }
  }

  public async getValidToken(): Promise<string | null> {
    // If no token exists, return null
    const token = this.accessToken || localStorage.getItem("access");
    if (!token) return null;

    // If token is not expired, return it
    if (!this.isTokenExpired(token)) {
      return token;
    }

    // If token is expired, try to refresh it
    return this.refreshToken();
  }

  public async refreshToken(): Promise<string | null> {
    // If refresh is already in progress, return the existing promise
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const response = await fetch(
          `${this.apiUrl}${this.baseEndpoint}/refresh/`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.access) {
            this.accessToken = data.access;
            localStorage.setItem("access", data.access);
            return data.access;
          }
        }

        // If refresh fails, clear auth state
        this.clearAuth();
        return null;
      } catch (error) {
        console.error("Token refresh error:", error);
        this.clearAuth();
        return null;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  private clearAuth() {
    this.accessToken = null;
    this.refreshPromise = null;
    localStorage.removeItem("user");
    localStorage.removeItem("access");
  }

  public async logout() {
    const token = await this.getValidToken();
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/logout/`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        }
      );

      if (!response.ok) {
        console.error("Logout failed:", await response.text());
      }
    } catch (error) {
      console.error("Logout API call failed:", error);
    } finally {
      this.clearAuth();
    }
  }

  public getAccessToken(): string | null {
    return this.accessToken;
  }
}

export const authService = new AuthService();
