export interface AdminDashboardStats {
  tenant_stats: {
    total_tenants: number;
    active_tenants: number;
    suspended_tenants: number;
    cancelled_tenants: number;
    pending_tenants: number;
  };
  user_stats: {
    total_users: number;
    admin_users: number;
    regular_users: number;
  };
  subscription_stats: {
    total_subscriptions: number;
    active_subscriptions: number;
    cancelled_subscriptions: number;
    trial_subscriptions: number;
  };
  transaction_stats: {
    total_transactions: number;
    total_revenue: string;
    total_charges: string;
    total_refunds: string;
    net_revenue: string;
  };
  recent_activity: {
    recent_tenants: AdminTenant[];
    recent_transactions: AdminTransaction[];
  };
}

export interface AdminTenant {
  id: string;
  name: string;
  domain: string;
  status: string;
  max_users: number;
  current_balance: string;
  credit_limit: string;
  available_balance: string;
  is_overdue: boolean;
  user_count: number;
  transaction_count: number;
  total_payments: string;
  total_charges: string;
  website?: string;
  features: any;
  created_at: string;
  updated_at: string;
  activated_at?: string;
  suspended_at?: string;
  cancelled_at?: string;
}

export interface AdminUser {
  id: string;
  user_id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  role: string;
  tenant_id?: string;
  tenant_name?: string;
  tenant_domain?: string;
  user_created_at: string;
  tenant_user_created_at: string;
  last_login?: string;
}

export interface AdminSubscription {
  id: string;
  tenant_id: string;
  tenant_name: string;
  tenant_domain: string;
  plan_name: string;
  status: string;
  price: string;
  billing_cycle: string;
  features: any;
  max_users: number;
  start_date: string;
  end_date: string;
  auto_renew: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminTransaction {
  id: string;
  tenant_name: string;
  transaction_type: string;
  amount: string;
  status: string;
  created_at: string;
}

export interface PaginationInfo {
  current_page: number;
  total_pages: number;
  total_count: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface AdminTenantsResponse {
  tenants: AdminTenant[];
  pagination: PaginationInfo;
  filters: {
    status_choices: any;
  };
}

export interface AdminUsersResponse {
  users: AdminUser[];
  pagination: PaginationInfo;
  filters: {
    role_choices: any;
  };
}

export interface AdminSubscriptionsResponse {
  subscriptions: AdminSubscription[];
  pagination: PaginationInfo;
  filters: {
    status_choices: any;
  };
}

export interface AdminTransactionsResponse {
  transactions: AdminTransaction[];
  pagination: PaginationInfo;
  summary: {
    total_payments: string;
    total_charges: string;
    total_refunds: string;
    total_credits: string;
    total_adjustments: string;
    total_transactions: number;
    net_amount: string;
  };
  filters: {
    transaction_types: any;
    status_choices: any;
    payment_methods: any;
  };
}

export interface AdminFilters {
  search?: string;
  page?: number;
  status?: string;
  role?: string;
  tenant_id?: string;
  type?: string;
  payment_method?: string;
  format?: string;
}

class AdminService {
  private apiUrl = import.meta.env.VITE_API_URL;
  private baseEndpoint = "/admin_panel";

  private getHeaders() {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("access") : null;
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  private buildQueryParams(filters: AdminFilters): string {
    const params = new URLSearchParams();

    if (filters.search) params.append("search", filters.search);
    if (filters.page) params.append("page", filters.page.toString());
    if (filters.status) params.append("status", filters.status);
    if (filters.role) params.append("role", filters.role);
    if (filters.tenant_id) params.append("tenant_id", filters.tenant_id);
    if (filters.type) params.append("type", filters.type);
    if (filters.payment_method)
      params.append("payment_method", filters.payment_method);

    return params.toString() ? `?${params.toString()}` : "";
  }

  /**
   * Get admin dashboard overview statistics
   */
  public async getDashboardStats(): Promise<AdminDashboardStats> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/dashboard/`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Error fetching dashboard stats: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
      throw error;
    }
  }

  /**
   * Get all tenants with filtering and pagination
   */
  public async getTenants(
    filters: AdminFilters = {}
  ): Promise<AdminTenantsResponse> {
    try {
      const queryParams = this.buildQueryParams(filters);
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/tenants/${queryParams}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Error fetching tenants: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Failed to fetch tenants:", error);
      throw error;
    }
  }

  /**
   * Get all users with filtering and pagination
   */
  public async getUsers(
    filters: AdminFilters = {}
  ): Promise<AdminUsersResponse> {
    try {
      const queryParams = this.buildQueryParams(filters);
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/users/${queryParams}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Error fetching users: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Failed to fetch users:", error);
      throw error;
    }
  }

  /**
   * Get all subscriptions with filtering and pagination
   */
  public async getSubscriptions(
    filters: AdminFilters = {}
  ): Promise<AdminSubscriptionsResponse> {
    try {
      const queryParams = this.buildQueryParams(filters);
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/subscriptions/${queryParams}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Error fetching subscriptions: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Failed to fetch subscriptions:", error);
      throw error;
    }
  }

  /**
   * Get all transactions with filtering and pagination
   */
  public async getTransactions(
    filters: AdminFilters = {}
  ): Promise<AdminTransactionsResponse> {
    try {
      const queryParams = this.buildQueryParams(filters);
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/transactions/${queryParams}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Error fetching transactions: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
      throw error;
    }
  }

  /**
   * Search across multiple admin entities
   */
  public async searchAll(query: string): Promise<{
    tenants: AdminTenant[];
    users: AdminUser[];
    subscriptions: AdminSubscription[];
    transactions: AdminTransaction[];
  }> {
    try {
      const [tenants, users, subscriptions, transactions] = await Promise.all([
        this.getTenants({ search: query, page: 1 }),
        this.getUsers({ search: query, page: 1 }),
        this.getSubscriptions({ search: query, page: 1 }),
        this.getTransactions({ search: query, page: 1 }),
      ]);

      return {
        tenants: tenants.tenants.slice(0, 5), // Limit to top 5 results
        users: users.users.slice(0, 5),
        subscriptions: subscriptions.subscriptions.slice(0, 5),
        transactions: transactions.transactions.slice(0, 5),
      };
    } catch (error) {
      console.error("Failed to search admin data:", error);
      throw error;
    }
  }

  /**
   * Get tenant details by ID
   */
  public async getTenantById(tenantId: string): Promise<AdminTenant> {
    try {
      const response = await this.getTenants({ tenant_id: tenantId });
      if (response.tenants.length === 0) {
        throw new Error(`Tenant with ID ${tenantId} not found`);
      }
      return response.tenants[0];
    } catch (error) {
      console.error("Failed to fetch tenant by ID:", error);
      throw error;
    }
  }

  /**
   * Get users for a specific tenant
   */
  public async getUsersByTenant(
    tenantId: string,
    filters: AdminFilters = {}
  ): Promise<AdminUsersResponse> {
    return this.getUsers({ ...filters, tenant_id: tenantId });
  }

  /**
   * Get subscriptions for a specific tenant
   */
  public async getSubscriptionsByTenant(
    tenantId: string,
    filters: AdminFilters = {}
  ): Promise<AdminSubscriptionsResponse> {
    return this.getSubscriptions({ ...filters, tenant_id: tenantId });
  }

  /**
   * Get transactions for a specific tenant
   */
  public async getTransactionsByTenant(
    tenantId: string,
    filters: AdminFilters = {}
  ): Promise<AdminTransactionsResponse> {
    return this.getTransactions({ ...filters, tenant_id: tenantId });
  }

  /**
   * Export data to CSV (placeholder for future implementation)
   */
  public async exportTenants(filters: AdminFilters = {}): Promise<Blob> {
    try {
      const queryParams = this.buildQueryParams({ ...filters, format: "csv" });
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/tenants/export/${queryParams}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`Error exporting tenants: ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      console.error("Failed to export tenants:", error);
      throw error;
    }
  }

  /**
   * Get real-time admin metrics (for dashboard refresh)
   */
  public async getMetrics(): Promise<{
    active_tenants: number;
    total_revenue: string;
    pending_transactions: number;
    system_health: string;
  }> {
    try {
      const stats = await this.getDashboardStats();
      return {
        active_tenants: stats.tenant_stats.active_tenants,
        total_revenue: stats.transaction_stats.total_revenue,
        pending_transactions: stats.transaction_stats.total_transactions,
        system_health: "healthy", // This could be enhanced with actual health checks
      };
    } catch (error) {
      console.error("Failed to fetch metrics:", error);
      throw error;
    }
  }
}

// Export singleton instance
export const adminService = new AdminService();
export default adminService;
