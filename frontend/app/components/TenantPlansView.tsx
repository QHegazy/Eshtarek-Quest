import { useState } from "react";
import { useSubscriptionPlans } from "~/hooks/useSubscriptionPlans";
import { useCurrentSubscription } from "~/hooks/useCurrentSubscription";
import { subscriptionService } from "~/services/subscriptionService";

export function TenantPlansView() {
  const { plans, loading, error, fetchPlans } = useSubscriptionPlans();
  const { currentSubscription, refetch: refetchCurrentSubscription } =
    useCurrentSubscription();
  const [subscribingTo, setSubscribingTo] = useState<string | null>(null);
  const [subscriptionError, setSubscriptionError] = useState<string | null>(
    null
  );
  const [subscriptionSuccess, setSubscriptionSuccess] = useState<string | null>(
    null
  );

  const handleSubscribe = async (planId: string) => {
    // Check if user is already subscribed to this plan
    if (
      currentSubscription &&
      String(currentSubscription.plan) === String(planId)
    ) {
      setSubscriptionError("أنت مشترك بالفعل في هذه الخطة");
      return;
    }

    setSubscribingTo(planId);
    setSubscriptionError(null);
    setSubscriptionSuccess(null);

    try {
      const response = await subscriptionService.subscribeToPlan(planId);

      if (response.success) {
        setSubscriptionSuccess(
          response.message || "تم الاشتراك في الخطة بنجاح"
        );
        // Refetch current subscription to update UI
        await refetchCurrentSubscription();
        // Optionally refetch plans to update UI
        if (fetchPlans) {
          fetchPlans();
        }
      } else {
        setSubscriptionError(response.error || "فشل في الاشتراك في الخطة");
      }
    } catch (error) {
      console.error("Failed to subscribe:", error);
      setSubscriptionError("حدث خطأ غير متوقع أثناء الاشتراك");
    } finally {
      setSubscribingTo(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="mr-3 text-gray-600">جاري التحميل...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        <div className="flex items-center gap-2">
          <span className="text-red-500">⚠️</span>
          {error}
        </div>
      </div>
    );
  }

  // Filter only active plans for tenant admins
  const activePlans = plans.filter((plan) => plan.is_active);

  return (
    <div className="p-6" dir="rtl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          خطط الاشتراك المتاحة
        </h1>
        <p className="text-gray-600 mt-2">
          اختر الخطة المناسبة لاحتياجات مؤسستك
        </p>
      </div>

      {/* Success Message */}
      {subscriptionSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          <div className="flex items-center gap-2">
            <span className="text-green-500">✅</span>
            {subscriptionSuccess}
          </div>
        </div>
      )}

      {/* Error Message */}
      {subscriptionError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <div className="flex items-center gap-2">
            <span className="text-red-500">⚠️</span>
            {subscriptionError}
          </div>
        </div>
      )}

      {/* Current Subscription Display */}
      {currentSubscription && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-blue-600 text-2xl">✨</span>
            <div>
              <h3 className="text-lg font-semibold text-blue-900">
                اشتراكك الحالي
              </h3>
              <p className="text-blue-700 text-sm">لديك اشتراك نشط حالياً</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex justify-between">
              <span className="text-blue-600">حالة الاشتراك:</span>
              <span className="font-medium text-blue-800">
                {currentSubscription.status === "active" ? "نشط" : "غير نشط"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-600">تاريخ البداية:</span>
              <span className="font-medium text-blue-800">
                {new Date(currentSubscription.start_date).toLocaleDateString(
                  "ar-SA"
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-600">تاريخ الانتهاء:</span>
              <span className="font-medium text-blue-800">
                {new Date(currentSubscription.end_date).toLocaleDateString(
                  "ar-SA"
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {activePlans.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-gray-400 text-8xl mb-6">💎</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            لا توجد خطط متاحة حالياً
          </h3>
          <p className="text-gray-500 text-lg">
            سيتم إضافة خطط اشتراك جديدة قريباً
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activePlans.map((plan) => {
            const isCurrentPlan =
              currentSubscription &&
              String(currentSubscription.plan) === String(plan.id);

            return (
              <div
                key={plan.id}
                className={`rounded-xl shadow-md p-6 border hover:shadow-lg transition-shadow relative ${
                  isCurrentPlan
                    ? "bg-blue-50 border-blue-300 ring-2 ring-blue-200"
                    : "bg-gray-100 border-gray-200"
                }`}
              >
                {/* Plan Type Badge */}
                <div className="absolute top-4 left-4">
                  <span
                    className={`${
                      plan.plan_type === "basic"
                        ? "plan-badge-basic"
                        : plan.plan_type === "pro"
                          ? "plan-badge-pro"
                          : "plan-badge-enterprise"
                    }`}
                  >
                    {plan.plan_type === "basic"
                      ? "أساسي"
                      : plan.plan_type === "pro"
                        ? "احترافي"
                        : "مؤسسي"}
                  </span>
                </div>

                <div className="mt-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {plan.description}
                  </p>

                  {/* Pricing */}
                  <div className="mb-6">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-blue-600">
                        {plan.price}
                      </span>
                      <span className="text-gray-500 text-sm">
                        {plan.currency}
                      </span>
                      <span className="text-gray-500 text-sm">
                        / {plan.duration_days} يوم
                      </span>
                    </div>
                  </div>

                  {/* Plan Details */}
                  <div className="space-y-3 mb-6  p-4 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">عدد المستخدمين:</span>
                      <span className="font-medium  text-gray-500">
                        {plan.max_users}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">مدة الاشتراك:</span>
                      <span className="font-medium   text-gray-600">
                        {plan.duration_days} يوم
                      </span>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">
                      المميزات المتضمنة:
                    </h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {Object.entries(plan.features)
                        .filter(([, enabled]) => enabled)
                        .map(([feature]) => (
                          <div
                            key={feature}
                            className="flex items-center gap-2 text-sm"
                          >
                            <span className="text-green-600">✓</span>
                            <span className="text-gray-700">
                              {feature.replace(/_/g, " ")}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Subscribe Button */}
                  <button
                    onClick={() =>
                      !isCurrentPlan && handleSubscribe(String(plan.id!))
                    }
                    disabled={
                      subscribingTo === String(plan.id!) || isCurrentPlan
                    }
                    className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
                      isCurrentPlan
                        ? "bg-blue-100 text-blue-700 border-2 border-blue-300 cursor-default"
                        : subscribingTo === String(plan.id!)
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : plan.plan_type === "enterprise"
                            ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800"
                            : plan.plan_type === "pro"
                              ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800"
                              : "bg-gradient-to-r from-gray-600 to-gray-700 text-white hover:from-gray-700 hover:to-gray-800"
                    } focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      !isCurrentPlan &&
                      (plan.plan_type === "enterprise"
                        ? "focus:ring-purple-500"
                        : plan.plan_type === "pro"
                          ? "focus:ring-blue-500"
                          : "focus:ring-gray-500")
                    }`}
                  >
                    {isCurrentPlan ? (
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-blue-600">✓</span>
                        خطتك الحالية
                      </div>
                    ) : subscribingTo === String(plan.id!) ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        جاري الاشتراك...
                      </div>
                    ) : (
                      "اشترك الآن"
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
