import { useState, useEffect } from "react";
import type { Route } from "./+types/dashboard._index";
import {
  adminService,
  type AdminDashboardStats,
} from "~/services/adminService";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "لوحة التحكم - اشتراك" },
    { name: "description", content: "لوحة التحكم الرئيسية لإدارة الاشتراكات" },
  ];
}

export default function DashboardIndex() {
  const [dashboardStats, setDashboardStats] =
    useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const stats = await adminService.getDashboardStats();
      setDashboardStats(stats);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطأ في تحميل إحصائيات لوحة التحكم"
      );
      console.error("Error fetching dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("ar-SA", {
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">جاري تحميل لوحة التحكم...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex justify-center items-center h-64">
          <div className="text-red-500">خطأ: {error}</div>
        </div>
      </div>
    );
  }

  if (!dashboardStats) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">لا توجد بيانات متاحة</div>
      </div>
    );
  }

  return (
    <>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                إجمالي الإيرادات
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats.transaction_stats.total_revenue} ريال
              </p>
              <p className="text-sm text-green-600">
                صافي: {dashboardStats.transaction_stats.net_revenue} ريال
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            إجمالي المعاملات:{" "}
            {dashboardStats.transaction_stats.total_transactions}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">الاشتراكات</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats.subscription_stats.total_subscriptions}
              </p>
              <p className="text-sm text-green-600">
                نشط: {dashboardStats.subscription_stats.active_subscriptions}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            تجريبي: {dashboardStats.subscription_stats.trial_subscriptions} |
            ملغي: {dashboardStats.subscription_stats.cancelled_subscriptions}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">المستأجرين</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats.tenant_stats.total_tenants}
              </p>
              <p className="text-sm text-green-600">
                نشط: {dashboardStats.tenant_stats.active_tenants}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            معلق: {dashboardStats.tenant_stats.pending_tenants} | موقوف:{" "}
            {dashboardStats.tenant_stats.suspended_tenants}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">المستخدمون</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats.user_stats.total_users}
              </p>
              <p className="text-sm text-blue-600">
                مدراء: {dashboardStats.user_stats.admin_users}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            مستخدمون عاديون: {dashboardStats.user_stats.regular_users}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              الاشتراكات النشطة مقابل الملغاة
            </h3>
            <button
              onClick={fetchDashboardStats}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
            >
              🔄 تحديث
            </button>
          </div>

          {/* Simple Chart Placeholder with Real Data */}
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="flex items-center justify-center gap-6 mb-6">
                <div className="text-center">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">نشط</span>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {dashboardStats.subscription_stats.active_subscriptions}
                  </div>
                </div>
                <div className="text-center">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">ملغي</span>
                  </div>
                  <div className="text-2xl font-bold text-red-600">
                    {dashboardStats.subscription_stats.cancelled_subscriptions}
                  </div>
                </div>
                <div className="text-center">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">تجريبي</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    {dashboardStats.subscription_stats.trial_subscriptions}
                  </div>
                </div>
              </div>
              <p className="text-gray-500 text-sm">
                إحصائيات الاشتراكات الحالية
              </p>
            </div>
          </div>
        </div>

        {/* Recent Tenants */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            المستأجرين الجدد
          </h3>
          <div className="space-y-4">
            {dashboardStats.recent_activity.recent_tenants.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                لا توجد مستأجرين جدد
              </div>
            ) : (
              dashboardStats.recent_activity.recent_tenants.map((tenant) => (
                <div key={tenant.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-medium text-sm">
                      {tenant.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {tenant.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(tenant.created_at)}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      tenant.status === "ACTIVE"
                        ? "bg-green-100 text-green-800"
                        : tenant.status === "PENDING"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {tenant.status === "ACTIVE"
                      ? "نشط"
                      : tenant.status === "PENDING"
                        ? "معلق"
                        : tenant.status === "SUSPENDED"
                          ? "موقوف"
                          : tenant.status === "CANCELLED"
                            ? "ملغي"
                            : tenant.status}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Recent Transactions Summary */}
          {dashboardStats.recent_activity.recent_transactions.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                المعاملات الأخيرة
              </h4>
              <div className="space-y-2">
                {dashboardStats.recent_activity.recent_transactions
                  .slice(0, 3)
                  .map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex justify-between items-center text-xs"
                    >
                      <span className="text-gray-600 truncate">
                        {transaction.tenant_name}
                      </span>
                      <span
                        className={`font-medium ${
                          transaction.transaction_type === "payment"
                            ? "text-green-600"
                            : transaction.transaction_type === "charge"
                              ? "text-blue-600"
                              : "text-red-600"
                        }`}
                      >
                        {transaction.amount} ريال
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
