import React, { useState, useEffect } from "react";
import type { CreatePlanRequest, SubscriptionPlan } from "~/types/subscription";

interface SubscriptionPlanFormProps {
  plan?: SubscriptionPlan | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreatePlanRequest) => Promise<void>;
  isLoading?: boolean;
}

const PLAN_TYPES = [
  { value: "free", label: "مجاني", color: "bg-gray-100 text-gray-800" },
  { value: "basic", label: "أساسي", color: "bg-gray-100 text-gray-800" },
  { value: "pro", label: "احترافي", color: "bg-blue-100 text-blue-800" },
  {
    value: "enterprise",
    label: "مؤسسي",
    color: "bg-purple-100 text-purple-800",
  },
] as const;

const CURRENCIES = [
  { value: "USD", label: "دولار أمريكي ($)" },
  { value: "SAR", label: "ريال سعودي (ر.س)" },
  { value: "EUR", label: "يورو (€)" },
] as const;

const AVAILABLE_FEATURES = [
  { key: "advanced_analytics", label: "تحليلات متقدمة" },
  { key: "priority_support", label: "دعم فني مميز" },
  { key: "custom_integrations", label: "تكاملات مخصصة" },
  { key: "unlimited_storage", label: "تخزين غير محدود" },
  { key: "api_access", label: "وصول للـ API" },
  { key: "white_labeling", label: "علامة تجارية مخصصة" },
  { key: "multi_user_access", label: "وصول متعدد المستخدمين" },
  { key: "advanced_reporting", label: "تقارير متقدمة" },
  { key: "sso_integration", label: "تكامل تسجيل الدخول الموحد" },
  { key: "backup_restore", label: "نسخ احتياطي واستعادة" },
] as const;

export function SubscriptionPlanForm({
  plan,
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: SubscriptionPlanFormProps) {
  const [formData, setFormData] = useState<CreatePlanRequest>({
    name: "",
    plan_type: "basic",
    description: "",
    price: "",
    currency: "USD",
    duration_days: 30,
    max_users: 1,
    features: {},
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form data when plan changes
  useEffect(() => {
    if (plan) {
      // Convert features to ensure all values are boolean (not undefined)
      const features: Record<string, boolean> = {};
      Object.entries(plan.features).forEach(([key, value]) => {
        features[key] = Boolean(value);
      });

      setFormData({
        name: plan.name,
        plan_type: plan.plan_type,
        description: plan.description,
        price: plan.price,
        currency: plan.currency,
        duration_days: plan.duration_days,
        max_users: plan.max_users,
        features,
      });
    } else {
      setFormData({
        name: "",
        plan_type: "basic",
        description: "",
        price: "",
        currency: "USD",
        duration_days: 30,
        max_users: 1,
        features: {},
      });
    }
    setErrors({});
  }, [plan]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const numValue = parseInt(value) || 0;
    setFormData((prev) => ({ ...prev, [name]: numValue }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFeatureToggle = (featureKey: string) => {
    setFormData((prev) => ({
      ...prev,
      features: {
        ...prev.features,
        [featureKey]: !prev.features[featureKey],
      },
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "اسم الخطة مطلوب";
    }

    if (!formData.description.trim()) {
      newErrors.description = "وصف الخطة مطلوب";
    }

    if (!formData.price.trim()) {
      newErrors.price = "سعر الخطة مطلوب";
    } else if (isNaN(parseFloat(formData.price))) {
      newErrors.price = "يجب أن يكون السعر رقماً صحيحاً";
    }

    if (formData.duration_days <= 0) {
      newErrors.duration_days = "مدة الخطة يجب أن تكون أكبر من صفر";
    }

    if (formData.max_users <= 0) {
      newErrors.max_users = "عدد المستخدمين يجب أن يكون أكبر من صفر";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay rtl">
      <div className="modal-content">
        <div className="modal-header">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {plan ? "تعديل خطة الاشتراك" : "إضافة خطة اشتراك جديدة"}
            </h2>
            <button
              onClick={onClose}
              className="modal-close"
              disabled={isLoading}
            >
              ✕
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
              المعلومات الأساسية
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="name"
                  className={`form-label ${errors.name ? "form-label-error" : ""} form-label-required`}
                >
                  اسم الخطة
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`form-input-rtl ${
                    errors.name
                      ? "form-field-error"
                      : formData.name
                        ? "form-field-filled"
                        : "form-field-empty"
                  } ${isLoading ? "form-field-disabled" : ""}`}
                  placeholder="مثال: الخطة المميزة"
                  disabled={isLoading}
                />
                {errors.name && <p className="form-error">{errors.name}</p>}
              </div>

              <div>
                <label
                  htmlFor="plan_type"
                  className="form-label form-label-required"
                >
                  نوع الخطة
                </label>
                <select
                  id="plan_type"
                  name="plan_type"
                  value={formData.plan_type}
                  onChange={handleInputChange}
                  className={`form-select ${
                    formData.plan_type
                      ? "form-field-filled"
                      : "form-field-empty"
                  } ${isLoading ? "form-field-disabled" : ""}`}
                  disabled={isLoading}
                >
                  {PLAN_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className={`form-label ${errors.description ? "form-label-error" : ""} form-label-required`}
              >
                وصف الخطة
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className={`form-textarea-rtl ${
                  errors.description
                    ? "form-field-error"
                    : formData.description
                      ? "form-field-filled"
                      : "form-field-empty"
                } ${isLoading ? "form-field-disabled" : ""}`}
                placeholder="وصف مفصل عن مميزات وفوائد هذه الخطة..."
                disabled={isLoading}
              />
              {errors.description && (
                <p className="form-error">{errors.description}</p>
              )}
            </div>
          </div>

          {/* Pricing Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
              معلومات التسعير
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="price"
                  className={`form-label ${errors.price ? "form-label-error" : ""} form-label-required`}
                >
                  السعر
                </label>
                <input
                  type="text"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  className={`form-input ${
                    errors.price
                      ? "form-field-error"
                      : formData.price
                        ? "form-field-filled"
                        : "form-field-empty"
                  } ${isLoading ? "form-field-disabled" : ""}`}
                  placeholder="29.99"
                  disabled={isLoading}
                />
                {errors.price && <p className="form-error">{errors.price}</p>}
              </div>

              <div>
                <label htmlFor="currency" className="form-label">
                  العملة
                </label>
                <select
                  id="currency"
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className={`form-select ${
                    formData.currency ? "form-field-filled" : "form-field-empty"
                  } ${isLoading ? "form-field-disabled" : ""}`}
                  disabled={isLoading}
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency.value} value={currency.value}>
                      {currency.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="duration_days"
                  className={`form-label ${errors.duration_days ? "form-label-error" : ""} form-label-required`}
                >
                  المدة (بالأيام)
                </label>
                <input
                  type="number"
                  id="duration_days"
                  name="duration_days"
                  value={formData.duration_days}
                  onChange={handleNumberChange}
                  min="1"
                  className={`form-input ${
                    errors.duration_days
                      ? "form-field-error"
                      : formData.duration_days
                        ? "form-field-filled"
                        : "form-field-empty"
                  } ${isLoading ? "form-field-disabled" : ""}`}
                  disabled={isLoading}
                />
                {errors.duration_days && (
                  <p className="form-error">{errors.duration_days}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="max_users"
                  className={`form-label ${errors.max_users ? "form-label-error" : ""} form-label-required`}
                >
                  الحد الأقصى للمستخدمين
                </label>
                <input
                  type="number"
                  id="max_users"
                  name="max_users"
                  value={formData.max_users}
                  onChange={handleNumberChange}
                  min="1"
                  className={`form-input ${
                    errors.max_users
                      ? "form-field-error"
                      : formData.max_users
                        ? "form-field-filled"
                        : "form-field-empty"
                  } ${isLoading ? "form-field-disabled" : ""}`}
                  disabled={isLoading}
                />
                {errors.max_users && (
                  <p className="form-error">{errors.max_users}</p>
                )}
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
              المميزات المتاحة
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {AVAILABLE_FEATURES.map((feature) => (
                <div
                  key={feature.key}
                  className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <input
                    type="checkbox"
                    id={feature.key}
                    checked={!!formData.features[feature.key]}
                    onChange={() => handleFeatureToggle(feature.key)}
                    className={`form-checkbox ${isLoading ? "form-field-disabled" : ""}`}
                    disabled={isLoading}
                  />
                  <label
                    htmlFor={feature.key}
                    className="flex-1 text-sm font-medium text-gray-700 cursor-pointer"
                  >
                    {feature.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
              disabled={isLoading}
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 btn-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="loading-spinner"></div>
                  {plan ? "جاري التحديث..." : "جاري الإنشاء..."}
                </div>
              ) : plan ? (
                "تحديث الخطة"
              ) : (
                "إنشاء الخطة"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
