import type { Tenant } from "~/types/tenant";

class TenantService {
  private apiUrl = import.meta.env.VITE_API_URL;
  private baseEndpoint = "/tenants";

  private getHeaders() {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("access") : null;
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }
  async getMyTenant(id: string): Promise<Tenant> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/${id}/`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );
      if (!response.ok) {
        throw new Error(`Error fetching tenant: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error("Failed to fetch tenant:", error);
      throw error;
    }
  }

  async updateTenant(id: string, tenantData: Tenant): Promise<Tenant> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/${id}/`,
        {
          method: "PUT",
          headers: this.getHeaders(),
          body: JSON.stringify(tenantData),
        }
      );
      if (!response.ok) {
        throw new Error(`Error updating tenant: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error("Failed to update tenant:", error);
      throw error;
    }
  }
}

export const tenantService = new TenantService();
