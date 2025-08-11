export interface SubscriptionPlan {
  deactived_at: any;
  id?: string;
  name: string;
  plan_type: "basic" | "pro" | "enterprise";
  description: string;
  price: string;
  currency: string;
  duration_days: number;
  max_users: number;
  features: {
    advanced_analytics?: boolean;
    priority_support?: boolean;
    custom_integrations?: boolean;
    unlimited_storage?: boolean;
    api_access?: boolean;
    white_labeling?: boolean;
    [key: string]: boolean | undefined;
  };
  created_at?: string;
  updated_at?: string;
  is_active?: boolean;
}

export interface CreatePlanRequest {
  name: string;
  plan_type: "basic" | "pro" | "enterprise";
  description: string;
  price: string;
  currency: string;
  duration_days: number;
  max_users: number;
  features: Record<string, boolean>;
}

export interface UpdatePlanRequest extends Partial<CreatePlanRequest> {
  id: string;
}

export interface PlanListResponse {
  results: SubscriptionPlan[];
  count: number;
  next?: string;
  previous?: string;
}

export interface CurrentSubscription {
  id: number;
  status: "active" | "inactive" | "expired";
  start_date: string;
  end_date: string;
  auto_renew: boolean;
  created_at: string;
  updated_at: string;
  tenant: string;
  plan: number;
}

export interface CurrentSubscriptionResponse {
  subscription: CurrentSubscription;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
