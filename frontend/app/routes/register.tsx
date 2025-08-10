import { Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import type { Route } from "./+types/register";
import { authService } from "~/services/authService";
import { useAuth } from "~/hooks/useAuth";
import type { RegisterForm } from "~/types/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "إنشاء حساب - اشتراك" },
    { name: "description", content: "أنشئ حسابك الجديد في منصة اشتراك" },
  ];
}

export default function Register() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    password_confirm: "",
    agreeTerms: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.username.trim()) {
      newErrors.username = "اسم المستخدم مطلوب";
    }
    if (!formData.first_name.trim()) {
      newErrors.first_name = "الاسم الأول مطلوب";
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = "اسم العائلة مطلوب";
    }
    if (!formData.email.trim()) {
      newErrors.email = "البريد الإلكتروني مطلوب";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "البريد الإلكتروني غير صحيح";
    }
    if (!formData.password) {
      newErrors.password = "كلمة المرور مطلوبة";
    } else if (formData.password.length < 8) {
      newErrors.password = "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
    }
    if (formData.password !== formData.password_confirm) {
      newErrors.password_confirm = "كلمات المرور غير متطابقة";
    }
    if (!formData.agreeTerms) {
      newErrors.agreeTerms = "يجب الموافقة على الشروط والأحكام";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      // Prepare registration data (exclude agreeTerms from API call)
      const registrationData: RegisterForm = {
        username: formData.username,
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        password: formData.password,
        password_confirm: formData.password_confirm,
      };

      const result = await authService.register(registrationData);

      if (result !== "register") {
        // Registration successful, update auth context and redirect to dashboard
        login(result.access, result.refresh, result.user);
        navigate("/dashboard", { replace: true });
      } else {
        setErrors({ general: "فشل في إنشاء الحساب. يرجى المحاولة مرة أخرى." });
      }
    } catch (err) {
      setErrors({ general: "حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-xl">
              <span className="text-white font-bold text-2xl">ا</span>
            </div>
          </div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">
            انضم إلينا اليوم
          </h2>
          <p className="text-gray-600 text-lg">
            أنشئ حسابك وابدأ في إدارة اشتراكاتك بذكاء
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          {/* General Error Message */}
          {errors.general && (
            <div className="alert-error mb-6">
              <div className="flex items-center gap-2">
                <span className="text-red-500">⚠️</span>
                {errors.general}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label
                htmlFor="username"
                className={`form-label ${errors.username ? "form-label-error" : ""} form-label-required`}
              >
                اسم المستخدم
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={formData.username}
                onChange={handleChange}
                className={`form-input-rtl ${
                  errors.username
                    ? "form-field-error"
                    : formData.username
                      ? "form-field-filled"
                      : "form-field-empty"
                }`}
                placeholder="أدخل اسم المستخدم"
              />
              {errors.username && (
                <p className="form-error">{errors.username}</p>
              )}
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="first_name"
                  className={`form-label ${errors.first_name ? "form-label-error" : ""} form-label-required`}
                >
                  الاسم الأول
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  autoComplete="given-name"
                  required
                  value={formData.first_name}
                  onChange={handleChange}
                  className={`form-input-rtl ${
                    errors.first_name
                      ? "form-field-error"
                      : formData.first_name
                        ? "form-field-filled"
                        : "form-field-empty"
                  }`}
                  placeholder="أدخل الاسم الأول"
                />
                {errors.first_name && (
                  <p className="form-error">{errors.first_name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="last_name"
                  className={`form-label ${errors.last_name ? "form-label-error" : ""} form-label-required`}
                >
                  اسم العائلة
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  autoComplete="family-name"
                  required
                  value={formData.last_name}
                  onChange={handleChange}
                  className={`form-input-rtl ${
                    errors.last_name
                      ? "form-field-error"
                      : formData.last_name
                        ? "form-field-filled"
                        : "form-field-empty"
                  }`}
                  placeholder="أدخل اسم العائلة"
                />
                {errors.last_name && (
                  <p className="form-error">{errors.last_name}</p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className={`form-label ${errors.email ? "form-label-error" : ""} form-label-required`}
              >
                البريد الإلكتروني
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className={`form-input ${
                  errors.email
                    ? "form-field-error"
                    : formData.email
                      ? "form-field-filled"
                      : "form-field-empty"
                }`}
                placeholder="example@email.com"
                dir="ltr"
              />
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className={`form-label ${errors.password ? "form-label-error" : ""} form-label-required`}
              >
                كلمة المرور
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={formData.password}
                onChange={handleChange}
                className={`form-input ${
                  errors.password
                    ? "form-field-error"
                    : formData.password
                      ? "form-field-filled"
                      : "form-field-empty"
                }`}
                placeholder="أدخل كلمة مرور قوية"
              />
              {errors.password && (
                <p className="form-error">{errors.password}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                يجب أن تحتوي على 8 أحرف على الأقل
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="password_confirm"
                className={`form-label ${errors.password_confirm ? "form-label-error" : ""} form-label-required`}
              >
                تأكيد كلمة المرور
              </label>
              <input
                id="password_confirm"
                name="password_confirm"
                type="password"
                autoComplete="new-password"
                required
                value={formData.password_confirm}
                onChange={handleChange}
                className={`form-input ${
                  errors.password_confirm
                    ? "form-field-error"
                    : formData.password_confirm
                      ? "form-field-filled"
                      : "form-field-empty"
                }`}
                placeholder="أعد إدخال كلمة المرور"
              />
              {errors.password_confirm && (
                <p className="form-error">{errors.password_confirm}</p>
              )}
            </div>

            {/* Terms Agreement */}
            <div>
              <div className="flex items-start">
                <input
                  id="agreeTerms"
                  name="agreeTerms"
                  type="checkbox"
                  required
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 focus:ring-2 border-gray-300 rounded mt-1 transition-all duration-200"
                />
                <label
                  htmlFor="agreeTerms"
                  className="mr-3 block text-sm text-gray-700"
                >
                  أوافق على{" "}
                  <Link
                    to="/terms"
                    className="text-blue-600 hover:text-blue-500 font-medium"
                  >
                    الشروط والأحكام
                  </Link>{" "}
                  و{" "}
                  <Link
                    to="/privacy"
                    className="text-blue-600 hover:text-blue-500 font-medium"
                  >
                    سياسة الخصوصية
                  </Link>
                </label>
              </div>
              {errors.agreeTerms && (
                <p className="mt-1 text-sm text-red-600">{errors.agreeTerms}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="loading-spinner"></div>
                  جاري إنشاء الحساب...
                </div>
              ) : (
                "إنشاء حساب جديد"
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              لديك حساب بالفعل؟{" "}
              <Link
                to="/login"
                className="font-semibold text-blue-600 hover:text-blue-500 transition-colors"
              >
                تسجيل الدخول
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
