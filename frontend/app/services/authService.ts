import type { LoginForm, RegisterForm, LoginResponse } from "~/types/auth";

export class AuthService {
  private apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";

  public async login(data: LoginForm): Promise<LoginResponse | "login"> {
    try {
      const response = await fetch(`${this.apiUrl}/api/v1/auth/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const responseData: LoginResponse = await response.json();
      if (response.ok && responseData.access) {
        localStorage.setItem("access_token", responseData.access);
        localStorage.setItem("refresh_token", responseData.refresh);
        localStorage.setItem("user", JSON.stringify(responseData.user));
        return responseData;
      }
      return "login";
    } catch (error) {
      console.error("Login error:", error);
      return "login";
    }
  }

  public async register(
    data: RegisterForm
  ): Promise<LoginResponse | "register"> {
    try {
      const response = await fetch(`${this.apiUrl}/api/v1/auth/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const responseData: LoginResponse = await response.json();

      if (response.ok && responseData.access) {
        // Store both access and refresh tokens
        localStorage.setItem("access_token", responseData.access);
        localStorage.setItem("refresh_token", responseData.refresh);
        localStorage.setItem("user", JSON.stringify(responseData.user));
        return responseData;
      }

      return "register";
    } catch (error) {
      console.error("Register error:", error);
      return "register";
    }
  }

  public async refreshToken(): Promise<string | null> {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      if (!refreshToken) return null;

      const response = await fetch(
        `${this.apiUrl}/api/v1/auth/token/refresh/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refresh: refreshToken }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("access_token", data.access);
        return data.access;
      }

      return null;
    } catch (error) {
      console.error("Token refresh error:", error);
      return null;
    }
  }
  public async logout() {
    try {
      const refreshToken = localStorage.getItem("refresh_token");

      if (refreshToken) {
        await fetch(`${this.apiUrl}/api/v1/auth/logout/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      }
    } catch (error) {
      console.error("Logout API call failed:", error);
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
    }
  }

  public getAccessToken(): string | null {
    return localStorage.getItem("access_token");
  }

  public getRefreshToken(): string | null {
    return localStorage.getItem("refresh_token");
  }
}

export const authService = new AuthService();
