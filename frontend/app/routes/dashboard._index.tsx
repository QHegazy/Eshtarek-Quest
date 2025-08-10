import type { Route } from "./+types/dashboard._index";

// Mock data for the dashboard
const mockCustomers = [
  {
    id: 1,
    name: "سامي الجروشة",
    email: "sami@example.com",
    status: "غير مشترك",
    date: "28 فبراير، 11:00 م",
    avatar: "س",
  },
  {
    id: 2,
    name: "محمد ناصر",
    email: "mohamed@example.com",
    status: "مشترك",
    date: "28 فبراير، 11:00 م",
    avatar: "https://via.placeholder.com/32",
  },
  {
    id: 3,
    name: "علي محمد",
    email: "ali@example.com",
    status: "غير مشترك",
    date: "28 فبراير، 11:00 م",
    avatar: "ع",
  },
  {
    id: 4,
    name: "عبد الزهراني",
    email: "abd@example.com",
    status: "مشترك",
    date: "28 فبراير، 11:00 م",
    avatar: "ع",
  },
  {
    id: 5,
    name: "عمر محمد",
    email: "omar@example.com",
    status: "مشترك",
    date: "28 فبراير، 11:00 م",
    avatar: "https://via.placeholder.com/32",
  },
];

export function meta({}: Route.MetaArgs) {
  return [
    { title: "لوحة التحكم - اشتراك" },
    { name: "description", content: "لوحة التحكم الرئيسية لإدارة الاشتراكات" },
  ];
}

export default function DashboardIndex() {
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
              <p className="text-2xl font-bold text-gray-900">28,568 ريال</p>
              <p className="text-sm text-green-600">+2.5% ↗</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            مقارنة بـ (73,258 ريال العام الماضي)
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">الاشتراكات</p>
              <p className="text-2xl font-bold text-gray-900">358</p>
              <p className="text-sm text-red-600">-3.0% ↘</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            مقارنة بـ (368 العام الماضي)
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">العملاء</p>
              <p className="text-2xl font-bold text-gray-900">462</p>
              <p className="text-sm text-green-600">+3.8% ↗</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            مقارنة بـ (338 العام الماضي)
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">المشتركون</p>
              <p className="text-2xl font-bold text-gray-900">268</p>
              <p className="text-sm text-green-600">+1.8% ↗</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            مقارنة بـ (258 العام الماضي)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              التفعيلات مقابل الإلغاءات
            </h3>
            <select className="form-select-sm form-field-empty">
              <option>هذا الأسبوع</option>
              <option>هذا الشهر</option>
              <option>هذا العام</option>
            </select>
          </div>

          {/* Simple Chart Placeholder */}
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">التفعيلات</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">الإلغاءات</span>
                </div>
              </div>
              <p className="text-gray-500">سيتم عرض الرسم البياني هنا</p>
            </div>
          </div>
        </div>

        {/* Recent Customers */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            العملاء الجدد
          </h3>
          <div className="space-y-4">
            {mockCustomers.map((customer) => (
              <div key={customer.id} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  {customer.avatar.startsWith("http") ? (
                    <img
                      src={customer.avatar}
                      alt=""
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <span className="text-blue-600 font-medium text-sm">
                      {customer.avatar}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {customer.name}
                  </p>
                  <p className="text-xs text-gray-500">{customer.date}</p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    customer.status === "مشترك"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {customer.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
