import { useState } from "react";
import { useSubscriptionPlans } from "~/hooks/useSubscriptionPlans";
import { SubscriptionPlanForm } from "~/components/SubscriptionPlanForm";
import type { CreatePlanRequest, SubscriptionPlan } from "~/types/subscription";

export function SubscriptionPlansManager() {
  const {
    plans,
    loading,
    error,
    createPlan,
    updatePlan,
    deletePlan,
    duplicatePlan,
    togglePlanStatus,
    clearError,
  } = useSubscriptionPlans();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  const handleCreatePlan = async (planData: CreatePlanRequest) => {
    setFormLoading(true);
    try {
      const response = await createPlan(planData);
      if (response.success) {
        setShowCreateForm(false);
        showSuccess("تم إنشاء الخطة بنجاح!");
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdatePlan = async (planData: CreatePlanRequest) => {
    if (!editingPlan?.id) return;

    setFormLoading(true);
    try {
      const response = await updatePlan(String(editingPlan.id), planData);
      if (response.success) {
        setEditingPlan(null);
        showSuccess("تم تحديث الخطة بنجاح!");
      }
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeletePlan = async (id: number | string) => {
    if (window.confirm("هل أنت متأكد من حذف هذه الخطة؟")) {
      const response = await deletePlan(String(id));
      if (response.success) {
        showSuccess("تم حذف الخطة بنجاح!");
      }
    }
  };

  const handleDuplicatePlan = async (id: number | string) => {
    const response = await duplicatePlan(String(id));
    if (response.success) {
      showSuccess("تم نسخ الخطة بنجاح!");
    }
  };

  const handleSubscribeToPlan = async (id: number | string) => {
    try {
      // You'll need to implement this in your subscriptionService
      const response = await fetch(`/api/subscriptions/subscribe/${id}`, {
        method: "POST",
      });
      if (response.ok) {
        showSuccess("تم الاشتراك في الخطة بنجاح!");
      }
    } catch (error) {
      console.error("Failed to subscribe:", error);
    }
  };

  const handleCloseForm = () => {
    setShowCreateForm(false);
    setEditingPlan(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="mr-3 text-gray-600">جاري التحميل...</span>
      </div>
    );
  }
  return (
    <div className="p-6" dir="rtl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">إدارة خطط الاشتراك</h1>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
        >
          <span>➕</span>
          إضافة خطة جديدة
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-green-500">✓</span>
            {successMessage}
          </div>
          <button
            onClick={() => setSuccessMessage("")}
            className="text-green-500 hover:text-green-700"
          >
            ✕
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-red-500">⚠️</span>
            {error}
          </div>
          <button
            onClick={clearError}
            className="text-red-500 hover:text-red-700"
          >
            ✕
          </button>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {plan.name}
                </h3>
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
              <div className="flex gap-2">
                {
                  <button
                    onClick={() =>
                      togglePlanStatus(String(plan.id!), !plan.is_active)
                    }
                    className={`${
                      plan.is_active
                        ? "status-badge-active"
                        : "status-badge-inactive"
                    } cursor-pointer hover:scale-105 transition-transform`}
                    title={plan.is_active ? "إلغاء تفعيل الخطة" : "تفعيل الخطة"}
                  >
                    {plan.is_active ? "🟢 مفعلة" : "⚪ غير مفعلة"}
                  </button>
                }
              </div>
            </div>

            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {plan.description}
            </p>

            <div className="space-y-2 mb-4 bg-gray-50 p-3 rounded-lg">
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">السعر:</span>
                <span className="font-semibold text-blue-600">
                  {plan.price} {plan.currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">المدة:</span>
                <span className="text-sm text-gray-500">
                  {plan.duration_days} يوم
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">المستخدمين:</span>
                <span className="text-sm text-gray-500">{plan.max_users}</span>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                المميزات:
              </h4>
              <div className="space-y-1 max-h-20 overflow-y-auto">
                {Object.entries(plan.features)
                  .slice(0, 4)
                  .map(([feature, enabled]) => (
                    <div
                      key={feature}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span
                        className={enabled ? "text-green-600" : "text-gray-400"}
                      >
                        {enabled ? "✓" : "✗"}
                      </span>
                      <span
                        className={enabled ? "text-gray-700" : "text-gray-400"}
                      >
                        {feature.replace(/_/g, " ")}
                      </span>
                    </div>
                  ))}
                {Object.keys(plan.features).length > 4 && (
                  <div className="text-xs text-gray-500">
                    +{Object.keys(plan.features).length - 4} مميزات أخرى
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              (
              <>
                <button
                  onClick={() => setEditingPlan(plan)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm transition-colors font-medium"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDuplicatePlan(plan.id!)}
                  className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-2 rounded-lg text-sm transition-colors font-medium"
                >
                  نسخ
                </button>
                <button
                  onClick={() => handleDeletePlan(plan.id!)}
                  className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 px-3 py-2 rounded-lg text-sm transition-colors font-medium"
                >
                  حذف
                </button>
              </>
              )
            </div>
          </div>
        ))}
      </div>

      {plans.length === 0 && !loading && (
        <div className="text-center py-16">
          <div className="text-gray-400 text-8xl mb-6">💎</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            لا توجد خطط اشتراك
          </h3>
          <p className="text-gray-500 mb-8 text-lg">
            ابدأ بإنشاء خطة اشتراك جديدة لعملائك
          </p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg transition-colors font-medium text-lg flex items-center gap-2 mx-auto"
          >
            <span>➕</span>
            إضافة خطة جديدة
          </button>
        </div>
      )}
      <SubscriptionPlanForm
        plan={editingPlan}
        isOpen={showCreateForm || !!editingPlan}
        onClose={handleCloseForm}
        onSubmit={editingPlan ? handleUpdatePlan : handleCreatePlan}
        isLoading={formLoading}
      />
    </div>
  );
}
