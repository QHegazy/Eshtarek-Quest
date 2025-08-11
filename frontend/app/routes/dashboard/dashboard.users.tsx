import { useState, useEffect } from "react";
import { useAuth } from "~/hooks/useAuth";
import { useUserRole } from "~/hooks/useUserRole";
import { tenantUserService } from "~/services/tenantUserService";
import {
  adminService,
  type AdminUser,
  type AdminFilters,
} from "~/services/adminService";
import type { RegisterForm } from "~/types/auth";

export default function DashboardUsers() {
  const { user } = useAuth();
  const { isSuperUser, isTenantAdmin, loading: roleLoading } = useUserRole();

  // State management
  const [users, setUsers] = useState<any[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"view" | "create">("view");
  const [filters, setFilters] = useState<AdminFilters>({
    page: 1,
    search: "",
    role: "",
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_count: 0,
    has_next: false,
    has_previous: false,
  });

  // Create user form
  const [createForm, setCreateForm] = useState<RegisterForm>({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    password_confirm: "",
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);

  useEffect(() => {
    if ((isSuperUser || isTenantAdmin) && !roleLoading) {
      fetchUsers();
    }
  }, [isSuperUser, isTenantAdmin, roleLoading, filters]);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isSuperUser) {
        // Super user: fetch all users via admin service
        const response = await adminService.getUsers(filters);
        setAdminUsers(response.users);
        setPagination(response.pagination);
      } else if (isTenantAdmin) {
        // Tenant admin: fetch tenant users
        const usersData = await tenantUserService.getTenantUsers();
        const usersArray = Array.isArray(usersData)
          ? usersData
          : usersData?.results || [];
        setUsers(usersArray);
      }
    } catch (err) {
      setError("فشل في تحميل المستخدمين");
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (searchTerm: string) => {
    setFilters((prev) => ({ ...prev, search: searchTerm, page: 1 }));
  };

  const handleRoleFilter = (role: string) => {
    setFilters((prev) => ({
      ...prev,
      role: role === "all" ? "" : role,
      page: 1,
    }));
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();

    setCreateLoading(true);
    setError(null);
    try {
      await tenantUserService.createTenantUser(createForm);
      setCreateSuccess(true);
      setCreateForm({
        username: "",
        email: "",
        first_name: "",
        last_name: "",
        password: "",
        password_confirm: "",
      });
      fetchUsers(); // Refresh the list
      setTimeout(() => setCreateSuccess(false), 3000);
    } catch (err) {
      setError("فشل في إنشاء المستخدم");
      console.error("Error creating user:", err);
    } finally {
      setCreateLoading(false);
    }
  };

  if (roleLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isSuperUser && !isTenantAdmin) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">
          ليس لديك صلاحية للوصول إلى إدارة المستخدمين
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          إدارة المستخدمين
        </h1>
        <p className="text-gray-600">
          {isSuperUser
            ? "إدارة جميع المستخدمين في النظام"
            : "إدارة مستخدمي المؤسسة"}
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">خطأ</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      )}

      {/* Success Message */}
      {createSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">نجح</h3>
              <div className="mt-2 text-sm text-green-700">
                تم إنشاء المستخدم بنجاح
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg">
        {!isSuperUser && (
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab("view")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "view"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                عرض المستخدمين
              </button>
              <button
                onClick={() => setActiveTab("create")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "create"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                إنشاء مستخدم جديد
              </button>
            </nav>
          </div>
        )}

        <div className="p-6">
          {activeTab === "view" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900">
                  قائمة المستخدمين
                </h2>
                {isSuperUser && (
                  <div className="flex items-center gap-4">
                    <input
                      type="text"
                      placeholder="بحث..."
                      className="form-input-rtl form-field-empty w-64 text-sm text-gray-500"
                      value={filters.search || ""}
                      onChange={(e) => handleSearch(e.target.value)}
                    />
                    <select
                      className="form-select-sm form-field-empty text-gray-500"
                      value={filters.role || "all"}
                      onChange={(e) => handleRoleFilter(e.target.value)}
                    >
                      <option value="all">جميع الأدوار</option>
                      <option value="SUPER_USER">مدير عام</option>
                      <option value="TENANT_ADMIN">مدير مستأجر</option>
                      <option value="TENANT_USER">مستخدم</option>
                    </select>
                    <span className="text-sm text-gray-500">
                      إجمالي: {pagination.total_count} مستخدم
                    </span>
                  </div>
                )}
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          الاسم
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          البريد الإلكتروني
                        </th>
                        {isSuperUser && (
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            المستأجر
                          </th>
                        )}
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          الدور
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          الحالة
                        </th>
                        {isSuperUser && (
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            آخر دخول
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {isSuperUser
                        ? adminUsers.map((user) => (
                            <tr key={user.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.first_name} {user.last_name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {user.username}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                  {user.email}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                  {user.tenant_name || "لا يوجد"}
                                </div>
                                {user.tenant_domain && (
                                  <div className="text-xs text-gray-500">
                                    {user.tenant_domain}
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    user.is_superuser
                                      ? "bg-red-100 text-red-800"
                                      : user.role === "TENANT_ADMIN"
                                        ? "bg-purple-100 text-purple-800"
                                        : "bg-blue-100 text-blue-800"
                                  }`}
                                >
                                  {user.is_superuser
                                    ? "مدير عام"
                                    : user.role === "TENANT_ADMIN"
                                      ? "مدير مستأجر"
                                      : "مستخدم"}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    user.is_active
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {user.is_active ? "نشط" : "غير نشط"}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {user.last_login
                                  ? new Date(
                                      user.last_login
                                    ).toLocaleDateString("ar-SA")
                                  : "لم يدخل"}
                              </td>
                            </tr>
                          ))
                        : users.map((user, index) => (
                            <tr key={user.id || index}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.first_name} {user.last_name}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                  {user.email}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    user.role === "TENANT_ADMIN"
                                      ? "bg-purple-100 text-purple-800"
                                      : "bg-blue-100 text-blue-800"
                                  }`}
                                >
                                  {user.role === "TENANT_ADMIN"
                                    ? "مدير"
                                    : "مستخدم"}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    user.is_active
                                      ? "bg-green-100 text-green-800"
                                      : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {user.is_active ? "نشط" : "غير نشط"}
                                </span>
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>

                  {((isSuperUser && adminUsers.length === 0) ||
                    (!isSuperUser && users.length === 0)) && (
                    <div className="text-center py-8">
                      <p className="text-gray-500">لا توجد مستخدمين</p>
                    </div>
                  )}
                </div>
              )}

              {/* Pagination for Super Users */}
              {isSuperUser && pagination.total_pages > 1 && (
                <div className="mt-6 flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    صفحة {pagination.current_page} من {pagination.total_pages}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        handlePageChange(pagination.current_page - 1)
                      }
                      disabled={!pagination.has_previous}
                      className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      السابق
                    </button>
                    <button
                      onClick={() =>
                        handlePageChange(pagination.current_page + 1)
                      }
                      disabled={!pagination.has_next}
                      className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      التالي
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "create" && !isSuperUser && (
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                إنشاء مستخدم جديد
              </h2>

              <form onSubmit={handleCreateUser} className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    اسم المستخدم
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.username}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, username: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-500  focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    required
                    value={createForm.email}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, email: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الاسم الأول
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.first_name}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        first_name: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-500  focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الاسم الأخير
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.last_name}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        last_name: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-500  focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    كلمة المرور
                  </label>
                  <input
                    type="password"
                    required
                    value={createForm.password}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, password: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-500  focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تأكيد كلمة المرور
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="تأكيد كلمة المرور"
                    value={createForm.password_confirm}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        password_confirm: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-500  focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={createLoading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {createLoading ? "جاري الإنشاء..." : "إنشاء مستخدم"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
