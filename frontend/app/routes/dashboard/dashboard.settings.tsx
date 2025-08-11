import { useState, useEffect } from "react";
import { tenantService } from "~/services/tenantService";
import { useAuth } from "~/hooks/useAuth";
import { useUserRole } from "~/hooks/useUserRole";
import type { Tenant } from "~/types/tenant";
import { InputField } from "~/components/FormField";

export default function DashboardSettings() {
  const { user } = useAuth();
  const { isTenantAdmin, loading: roleLoading } = useUserRole();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    domain: "",
    website: "",
  });
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  useEffect(() => {
    if (isTenantAdmin && user?.tenant_id && !roleLoading) {
      fetchTenantData();
    }
  }, [isTenantAdmin, user?.tenant_id, roleLoading]);

  const fetchTenantData = async () => {
    if (!user?.tenant_id) return;

    setLoading(true);
    setError(null);
    try {
      const tenantData = await tenantService.getMyTenant(user.tenant_id);
      setTenant(tenantData);
      // Initialize edit form with current data
      setEditForm({
        name: tenantData.name,
        domain: tenantData.domain,
        website: tenantData.website || "",
      });
    } catch (err) {
      setError("Failed to load tenant data");
      console.error("Error fetching tenant:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = () => {
    if (tenant) {
      setEditForm({
        name: tenant.name,
        domain: tenant.domain,
        website: tenant.website || "",
      });
      setIsEditing(true);
      setUpdateSuccess(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setError(null);
    setUpdateSuccess(false);
  };

  const handleFormChange = (field: string, value: string) => {
    setEditForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleUpdateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenant?.id) return;

    setUpdateLoading(true);
    setError(null);
    setUpdateSuccess(false);

    try {
      const updatedTenant = await tenantService.updateTenant(tenant.id, {
        ...tenant,
        name: editForm.name,
        domain: editForm.domain,
        website: editForm.website,
      });

      setTenant(updatedTenant);
      setIsEditing(false);
      setUpdateSuccess(true);

      // Hide success message after 3 seconds
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (err) {
      setError("فشل في تحديث بيانات المؤسسة");
      console.error("Error updating tenant:", err);
    } finally {
      setUpdateLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "text-green-600 bg-green-100";
      case "PENDING":
        return "text-yellow-600 bg-yellow-100";
      case "INACTIVE":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  if (roleLoading) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">⚙️</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          جاري التحميل...
        </h3>
      </div>
    );
  }

  if (!isTenantAdmin) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">⚙️</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">الإعدادات</h3>
        <p className="text-gray-600">لا توجد إعدادات متاحة لدورك الحالي</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          إعدادات المؤسسة
        </h1>
        <p className="text-gray-600">إدارة بيانات ومعلومات المؤسسة</p>
      </div>

      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">جاري تحميل بيانات المؤسسة...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
          <button
            onClick={fetchTenantData}
            className="mt-2 text-red-600 hover:text-red-800 underline"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {updateSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800">تم تحديث بيانات المؤسسة بنجاح!</p>
        </div>
      )}

      {tenant && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">
              معلومات المؤسسة
            </h2>
            {!isEditing && (
              <button
                onClick={handleEditClick}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                تعديل البيانات
              </button>
            )}
          </div>

          <div className="px-6 py-4 space-y-6">
            {isEditing ? (
              <form onSubmit={handleUpdateTenant} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    label="اسم المؤسسة"
                    name="name"
                    type="text"
                    value={editForm.name}
                    onChange={(e) => handleFormChange("name", e.target.value)}
                    required
                  />

                  <InputField
                    label="النطاق"
                    name="domain"
                    type="text"
                    value={editForm.domain}
                    onChange={(e) => handleFormChange("domain", e.target.value)}
                    required
                  />

                  <InputField
                    label="الموقع الإلكتروني"
                    name="website"
                    type="text"
                    value={editForm.website}
                    onChange={(e) =>
                      handleFormChange("website", e.target.value)
                    }
                    placeholder="https://example.com"
                  />
                </div>

                <div className="flex justify-end space-x-3 space-x-reverse pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    disabled={updateLoading}
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={updateLoading}
                  >
                    {updateLoading ? "جاري الحفظ..." : "حفظ التغييرات"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    اسم المؤسسة
                  </label>
                  <p className="text-gray-900 font-medium">{tenant.name}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    النطاق
                  </label>
                  <p className="text-gray-900">{tenant.domain}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الموقع الإلكتروني
                  </label>
                  <p className="text-gray-900">
                    {tenant.website || "غير محدد"}
                  </p>
                </div>
              </div>
            )}

            {!isEditing && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الحالة
                  </label>
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(tenant.status)}`}
                  >
                    {tenant.status === "ACTIVE"
                      ? "نشط"
                      : tenant.status === "PENDING"
                        ? "في الانتظار"
                        : "غير نشط"}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الحد الأقصى للمستخدمين
                  </label>
                  <p className="text-gray-900">{tenant.max_users}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الرصيد الحالي
                  </label>
                  <p className="text-gray-900">{tenant.current_balance} ر.س</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    حد الائتمان
                  </label>
                  <p className="text-gray-900">{tenant.credit_limit} ر.س</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تاريخ الإنشاء
                  </label>
                  <p className="text-gray-900">
                    {formatDate(tenant.created_at)}
                  </p>
                </div>
              </div>
            )}

            {tenant.activated_at && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ التفعيل
                </label>
                <p className="text-gray-900">
                  {formatDate(tenant.activated_at)}
                </p>
              </div>
            )}

            {tenant.suspended_at && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ التعليق
                </label>
                <p className="text-gray-900 text-red-600">
                  {formatDate(tenant.suspended_at)}
                </p>
              </div>
            )}

            {tenant.cancelled_at && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ الإلغاء
                </label>
                <p className="text-gray-900 text-red-600">
                  {formatDate(tenant.cancelled_at)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
