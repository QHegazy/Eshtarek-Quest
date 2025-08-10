import { useState, useEffect, useCallback } from "react";
import { subscriptionService } from "~/services/subscriptionService";
import type {
  SubscriptionPlan,
  CreatePlanRequest,
  ApiResponse,
} from "~/types/subscription";

const toActive = <T extends { deactived_at?: string | null }>(item: T) =>
  ({ ...item, is_active: !item.deactived_at }) as T & { is_active: boolean };

type AsyncFn<T> = () => Promise<ApiResponse<T>>;

export function useSubscriptionPlans() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  // generic request wrapper to reduce repetition
  const doRequest = useCallback(async <T>(fn: AsyncFn<T>) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fn();
      return res as ApiResponse<T>;
    } catch (e) {
      const errorRes = { success: false as const, error: "حدث خطأ غير متوقع" };
      setError(errorRes.error);
      return errorRes;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPlans = useCallback(
    async (params?: {
      page?: number;
      limit?: number;
      search?: string;
      plan_type?: string;
    }) => {
      const res = await doRequest(() =>
        subscriptionService.getAllPlans(params)
      );
      if (res.success && res.data) {
        const mapped = res.data.results.map((p) => toActive(p));
        setPlans(mapped as SubscriptionPlan[]);
        setTotalCount(res.data.count);
      } else {
        setPlans([]);
        setError(res.error || "فشل في جلب الخطط");
      }
      return res;
    },
    [doRequest]
  );

  const mutateThenRefresh = useCallback(
    async <T>(fn: AsyncFn<T>) => {
      const res = await doRequest(fn);
      if (res.success) await fetchPlans();
      else setError(res.error || "عملية فشلت");
      return res;
    },
    [doRequest, fetchPlans]
  );

  const createPlan = useCallback(
    (planData: CreatePlanRequest) =>
      mutateThenRefresh(() => subscriptionService.createPlan(planData)),
    [mutateThenRefresh]
  );

  const updatePlan = useCallback(
    (id: string, planData: Partial<CreatePlanRequest>) =>
      mutateThenRefresh(() => subscriptionService.updatePlan(id, planData)),
    [mutateThenRefresh]
  );

  const deletePlan = useCallback(
    (id: string) => mutateThenRefresh(() => subscriptionService.deletePlan(id)),
    [mutateThenRefresh]
  );

  const duplicatePlan = useCallback(
    (id: string, newName?: string) =>
      mutateThenRefresh(() => subscriptionService.duplicatePlan(id, newName)),
    [mutateThenRefresh]
  );

  const togglePlanStatus = useCallback(
    async (id: string, isActive: boolean) => {
      const res = await doRequest(() =>
        subscriptionService.togglePlanStatus(id, isActive)
      );
      if (res.success) {
        setPlans((prev) =>
          prev.map((p) =>
            p.id === Number(id)
              ? {
                  ...p,
                  is_active: isActive,
                  deactived_at: isActive ? null : new Date().toISOString(),
                }
              : p
          )
        );
      } else {
        setError(res.error || "فشل في تغيير حالة الخطة");
      }
      return res;
    },
    [doRequest]
  );

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  return {
    plans,
    loading,
    error,
    totalCount,
    fetchPlans,
    createPlan,
    updatePlan,
    deletePlan,
    duplicatePlan,
    togglePlanStatus,
    clearError: () => setError(null),
  };
}

export function useSubscriptionPlan(id: string) {
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const doRequest = useCallback(async <T>(fn: AsyncFn<T>) => {
    setLoading(true);
    setError(null);
    try {
      return (await fn()) as ApiResponse<T>;
    } catch {
      const errorRes = { success: false as const, error: "حدث خطأ غير متوقع" };
      setError(errorRes.error);
      return errorRes;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPlan = useCallback(async () => {
    if (!id) return;
    const res = await doRequest(() => subscriptionService.getPlanById(id));
    if (res.success && res.data)
      setPlan(toActive(res.data) as SubscriptionPlan);
    else {
      setPlan(null);
      setError(res.error || "فشل في جلب تفاصيل الخطة");
    }
    return res;
  }, [id, doRequest]);

  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);

  return {
    plan,
    loading,
    error,
    refetch: fetchPlan,
    clearError: () => setError(null),
  };
}
