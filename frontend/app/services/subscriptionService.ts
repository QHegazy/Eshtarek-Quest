import type {
  SubscriptionPlan,
  CreatePlanRequest,
  UpdatePlanRequest,
  PlanListResponse,
  ApiResponse,
} from "~/types/subscription";

export class SubscriptionService {
  private apiUrl = import.meta.env.VITE_API_URL;
  private baseEndpoint = "/subscriptions/plans";

  private getHeaders(): HeadersInit {
    const token = localStorage.getItem("access");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    try {
      const data = await response.json();

      if (response.ok) {
        return {
          success: true,
          data,
        };
      } else {
        return {
          success: false,
          error: data.message || data.error || "حدث خطأ غير متوقع",
          message: data.message,
        };
      }
    } catch (error) {
      return {
        success: false,
        error: "خطأ في الاتصال بالخادم",
      };
    }
  }

  /**
   * Get all subscription plans
   */
  async getAllPlans(params?: {}): Promise<ApiResponse<PlanListResponse>> {
    try {
      console.log(this.apiUrl);
      const url = `${this.apiUrl}${this.baseEndpoint}/`;

      const response = await fetch(url, {
        method: "GET",
        headers: this.getHeaders(),
      });

      return this.handleResponse<PlanListResponse>(response);
    } catch (error) {
      return {
        success: false,
        error: "فشل في جلب الخطط",
      };
    }
  }

  /**
   * Get a single subscription plan by ID
   */
  async getPlanById(id: string): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/${id}/`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      return this.handleResponse<SubscriptionPlan>(response);
    } catch (error) {
      return {
        success: false,
        error: "فشل في جلب تفاصيل الخطة",
      };
    }
  }

  /**
   * Create a new subscription plan
   */
  async createPlan(
    planData: CreatePlanRequest
  ): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      const response = await fetch(`${this.apiUrl}${this.baseEndpoint}/`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(planData),
      });

      return this.handleResponse<SubscriptionPlan>(response);
    } catch (error) {
      return {
        success: false,
        error: "فشل في إنشاء الخطة",
      };
    }
  }

  /**
   * Update an existing subscription plan
   */
  async updatePlan(
    id: string,
    planData: Partial<CreatePlanRequest>
  ): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/${id}/`,
        {
          method: "PUT",
          headers: this.getHeaders(),
          body: JSON.stringify(planData),
        }
      );

      return this.handleResponse<SubscriptionPlan>(response);
    } catch (error) {
      return {
        success: false,
        error: "فشل في تحديث الخطة",
      };
    }
  }

  /**
   * Partially update a subscription plan
   */
  async patchPlan(
    id: string,
    planData: Partial<CreatePlanRequest>
  ): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/${id}/`,
        {
          method: "PATCH",
          headers: this.getHeaders(),
          body: JSON.stringify(planData),
        }
      );

      return this.handleResponse<SubscriptionPlan>(response);
    } catch (error) {
      return {
        success: false,
        error: "فشل في تحديث الخطة",
      };
    }
  }

  /**
   * Delete a subscription plan
   */
  async deletePlan(id: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/${id}/`,
        {
          method: "DELETE",
          headers: this.getHeaders(),
        }
      );

      if (response.ok) {
        return {
          success: true,
          message: "تم حذف الخطة بنجاح",
        };
      } else {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || "فشل في حذف الخطة",
        };
      }
    } catch (error) {
      return {
        success: false,
        error: "فشل في حذف الخطة",
      };
    }
  }

  /**
   * Activate a subscription plan
   */
  async activatePlan(id: string): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/${id}/activate/`,
        {
          method: "POST",
          headers: this.getHeaders(),
        }
      );

      return this.handleResponse<SubscriptionPlan>(response);
    } catch (error) {
      return {
        success: false,
        error: "فشل في تفعيل الخطة",
      };
    }
  }

  /**
   * Deactivate a subscription plan
   */
  async deactivatePlan(id: string): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/${id}/deactivate/`,
        {
          method: "POST",
          headers: this.getHeaders(),
        }
      );

      return this.handleResponse<SubscriptionPlan>(response);
    } catch (error) {
      return {
        success: false,
        error: "فشل في إلغاء تفعيل الخطة",
      };
    }
  }

  /**
   * Toggle plan active status (uses specific activate/deactivate endpoints)
   */
  async togglePlanStatus(
    id: string,
    isActive: boolean
  ): Promise<ApiResponse<SubscriptionPlan>> {
    if (isActive) {
      return this.activatePlan(id);
    } else {
      return this.deactivatePlan(id);
    }
  }

  /**
   * Duplicate a subscription plan
   */
  async duplicatePlan(
    id: string,
    newName?: string
  ): Promise<ApiResponse<SubscriptionPlan>> {
    try {
      // First get the original plan
      const originalPlanResponse = await this.getPlanById(id);

      if (!originalPlanResponse.success || !originalPlanResponse.data) {
        return {
          success: false,
          error: "فشل في جلب الخطة الأصلية",
        };
      }

      const originalPlan = originalPlanResponse.data;

      // Create a copy with modified name
      const duplicatedPlan: CreatePlanRequest = {
        name: newName || `${originalPlan.name} - نسخة`,
        plan_type: originalPlan.plan_type,
        description: originalPlan.description,
        price: originalPlan.price,
        currency: originalPlan.currency,
        duration_days: originalPlan.duration_days,
        max_users: originalPlan.max_users,
        features: originalPlan.features,
      };

      return this.createPlan(duplicatedPlan);
    } catch (error) {
      return {
        success: false,
        error: "فشل في نسخ الخطة",
      };
    }
  }

  /**
   * Get plans by type
   */
  async getPlansByType(
    planType: "basic" | "pro" | "enterprise"
  ): Promise<ApiResponse<SubscriptionPlan[]>> {
    const response = await this.getAllPlans({ plan_type: planType });

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data.results,
      };
    }

    return {
      success: false,
      error: response.error,
    };
  }

  /**
   * Search plans by name or description
   */
  async searchPlans(query: string): Promise<ApiResponse<SubscriptionPlan[]>> {
    const response = await this.getAllPlans({ search: query });

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data.results,
      };
    }

    return {
      success: false,
      error: response.error,
    };
  }

  /**
   * Get plan statistics
   */
  async getPlanStats(): Promise<
    ApiResponse<{
      total_plans: number;
      active_plans: number;
      plans_by_type: Record<string, number>;
    }>
  > {
    try {
      const response = await fetch(
        `${this.apiUrl}${this.baseEndpoint}/stats/`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      return this.handleResponse(response);
    } catch (error) {
      return {
        success: false,
        error: "فشل في جلب إحصائيات الخطط",
      };
    }
  }

  /**
   * Subscribe to a plan
   */
  async subscribeToPlan(planId: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${this.apiUrl}/subscriptions/subscribe/`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ plan_id: planId }),
      });

      if (response.ok) {
        return {
          success: true,
          message: "تم الاشتراك في الخطة بنجاح",
        };
      } else {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.message || "فشل في الاشتراك في الخطة",
        };
      }
    } catch (error) {
      return {
        success: false,
        error: "فشل في الاشتراك في الخطة",
      };
    }
  }
  async getMyPlan(): Promise<ApiResponse<any>> {
    try {
      const response = await fetch(`${this.apiUrl}/subscriptions/subscribe/`, {
        method: "GET",
        headers: this.getHeaders(),
      });

      return this.handleResponse<any>(response);
    } catch (error) {
      return {
        success: false,
        error: "فشل في جلب الخطة النشطة",
      };
    }
  }
}

export const subscriptionService = new SubscriptionService();
