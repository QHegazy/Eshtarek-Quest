interface Tenant {
  id?: string;
  name: string;
  domain: string;
  website: string;
  status: "ACTIVE" | "INACTIVE" | "PENDING";
  max_users: number;
  features: Record<string, any>;
  current_balance: string;
  credit_limit: string;
  cancelled_at: string | null;
  activated_at: string | null;
  suspended_at: string | null;
  created_at: string;
  updated_at: string;
}

export type { Tenant };
