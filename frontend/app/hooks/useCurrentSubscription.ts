import { useState, useEffect, useCallback } from "react";
import { subscriptionService } from "~/services/subscriptionService";
import type {
  CurrentSubscription,
  CurrentSubscriptionResponse,
  ApiResponse,
} from "~/types/subscription";

export function useCurrentSubscription() {
  const [currentSubscription, setCurrentSubscription] =
    useState<CurrentSubscription | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCurrentSubscription = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await subscriptionService.getMyPlan();

      if (response.success && response.data) {
        // Handle the API response structure: { subscription: {...}, message: "..." }
        const subscriptionData = response.data as CurrentSubscriptionResponse;
        if (subscriptionData.subscription) {
          setCurrentSubscription(subscriptionData.subscription);
        } else {
          setCurrentSubscription(null);
        }
      } else {
        setCurrentSubscription(null);
        // Don't set error for no subscription case
        if (response.error && !response.error.includes("لا يوجد اشتراك")) {
          setError(response.error);
        }
      }
    } catch (error) {
      console.error("Failed to fetch current subscription:", error);
      setCurrentSubscription(null);
      setError("حدث خطأ غير متوقع أثناء جلب الاشتراك الحالي");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentSubscription();
  }, [fetchCurrentSubscription]);

  return {
    currentSubscription,
    loading,
    error,
    refetch: fetchCurrentSubscription,
    clearError: () => setError(null),
  };
}
