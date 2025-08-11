import type { RegisterForm } from "~/types/auth";

class TenantUserService {
  private apiUrl = import.meta.env.VITE_API_URL;
  private baseEndpoint = "/tenant_user";

  private getHeaders() {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("access") : null;
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  public async getTenantUsers() {
    try {
      const response = await fetch(`${this.apiUrl}${this.baseEndpoint}/`, {
        method: "GET",
        headers: this.getHeaders(),
      });
      if (!response.ok) {
        throw new Error(`Error fetching tenant users: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error("Failed to fetch tenant users:", error);
      throw error;
    }
  }

  public async getTenantUser(id: string) {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/${id}/`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );
      if (!response.ok) {
        throw new Error(`Error fetching tenant user: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error("Failed to fetch tenant user:", error);
      throw error;
    }
  }

  public async createTenantUser(tenantUser: RegisterForm) {
    try {
      const response = await fetch(`${this.apiUrl}${this.baseEndpoint}/`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(tenantUser),
      });
      if (!response.ok) {
        throw new Error(`Error creating tenant user: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error("Failed to create tenant user:", error);
      throw error;
    }
  }
}

export const tenantUserService = new TenantUserService();
