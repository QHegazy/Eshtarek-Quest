import { useUserRole } from "~/hooks/useUserRole";
import { SubscriptionPlansManager } from "~/components/SubscriptionPlansManager";
import { TenantPlansView } from "~/components/TenantPlansView";

export function RoleBasedPlansManager() {
  const { loading, error, isSuperUser, isTenantAdmin, isTenantUser } =
    useUserRole();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="mr-3 text-gray-600">جاري التحقق من الصلاحيات...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-400 text-6xl mb-4">⚠️</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          خطأ في التحقق من الصلاحيات
        </h3>
        <p className="text-gray-500">{error}</p>
      </div>
    );
  }

  if (isTenantAdmin) {
    return <TenantPlansView />;

  }
  // Tenant users cannot see any plans
  if (isTenantUser) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          لا يمكنك الوصول إلى خطط الاشتراك
        </h3>
        <p className="text-gray-500">يرجى التواصل مع مدير النظام للاطلاع على خطط الاشتراك المتاحة</p>
      </div>
    );
  }

  return <SubscriptionPlansManager />;

}
