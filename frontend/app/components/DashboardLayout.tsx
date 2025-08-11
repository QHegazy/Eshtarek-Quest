import { useMemo } from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import { useAuth } from "~/hooks/useAuth";
import { useUserRole } from "~/hooks/useUserRole";

interface SidebarItem {
  name: string;
  icon: string;
  path: string;
  isVisible: (roles: {
    isSuperUser: boolean;
    isTenantAdmin: boolean;
  }) => boolean;
}

const sidebarConfig: SidebarItem[] = [
  {
    name: "لوحة التحكم",
    icon: "📊",
    path: "/dashboard",
    isVisible: (roles) => roles.isSuperUser ,
  },
  {
    name: "الاشتراكات",
    icon: "📋",
    path: "/dashboard/subscriptions",
    isVisible: (roles) => roles.isSuperUser,
  },
  {
    name: "خطط الاشتراك",
    icon: "💎",
    path: "/dashboard/plans",
    isVisible: (roles) => roles.isSuperUser || roles.isTenantAdmin,
  },
  {
    name: "الإعدادات",
    icon: "⚙️",
    path: "/dashboard/settings",
    isVisible: (roles) => roles.isTenantAdmin,
  },
  {
    name: "المستخدمين",
    icon: "👥",
    path: "/dashboard/users",
    isVisible: (roles) => roles.isSuperUser || roles.isTenantAdmin,
  },
  {
    name: "المدفوعات",
    icon: "💰",
    path: "/dashboard/billing",
    isVisible: (roles) => roles.isTenantAdmin,
  },
  {
    name: "المستأجرين",
    icon: "🏠",
    path: "/dashboard/tenants",
    isVisible: (roles) => roles.isSuperUser,
  },
  {
    name: "العمليات",
    icon: "💳",
    path: "/dashboard/transactions",
    isVisible: (roles) => roles.isSuperUser,
  },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { isSuperUser, isTenantAdmin, loading } = useUserRole();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActiveRoute = (path: string) => {
    return path === "/dashboard"
      ? location.pathname === path
      : location.pathname.startsWith(path);
  };

  const visibleSidebarItems = useMemo(() => {
    if (loading) return [];
    const roles = { isSuperUser, isTenantAdmin };
    return sidebarConfig.filter((item) => item.isVisible(roles));
  }, [loading, isSuperUser, isTenantAdmin]);

  return (
    <div className="flex h-screen bg-gray-50" dir="rtl">
      <div className="w-64 bg-white shadow-sm border-l border-gray-200">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">ا</span>
            </div>
            <span className="text-xl font-bold text-gray-900">اشتراك</span>
          </div>
        </div>
        <nav className="px-4 space-y-1">
          {visibleSidebarItems.map((item) => (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActiveRoute(item.path)
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <span className="ml-3">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex-1 overflow-auto">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                صباح الخير، {user?.username}
              </h1>
              <p className="text-gray-600">
                مرحباً بعودتك، سعداء برؤيتك مرة أخرى!
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-400 hover:text-gray-600">
                🔔
              </button>
              <div className="flex items-center gap-2">
                <img
                  className="rounded-full"
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                    user?.username || "U"
                  )}&background=random&size=32`}
                  alt="User Avatar"
                />
                <span className="text-sm font-medium text-gray-700">
                  {user?.username}
                </span>
                <button
                  className="text-sm text-gray-500 hover:text-gray-700"
                  onClick={handleLogout}
                >
                  تسجيل خروج
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
