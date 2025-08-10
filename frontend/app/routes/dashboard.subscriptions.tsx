import type { Route } from "./+types/dashboard.subscriptions";

const mockSubscriptions = [
  {
    id: 1,
    name: "محمد ناصر",
    email: "example@mail.com",
    plan: "الاشتراك الذهبي",
    price: "100 ريال",
    subscriptionDate: "24 يناير 2023",
    renewsOn: "24 فبراير 2023",
    status: "مدفوع",
  },
  {
    id: 2,
    name: "محمد ناصر",
    email: "example@mail.com",
    plan: "الاشتراك الذهبي",
    price: "100 ريال",
    subscriptionDate: "24 يناير 2023",
    renewsOn: "24 فبراير 2023",
    status: "غير مدفوع",
  },
  {
    id: 3,
    name: "محمد ناصر",
    email: "example@mail.com",
    plan: "الاشتراك الذهبي",
    price: "100 ريال",
    subscriptionDate: "24 يناير 2023",
    renewsOn: "24 فبراير 2023",
    status: "مدفوع",
  },
];

export function meta({}: Route.MetaArgs) {
  return [
    { title: "الاشتراكات - اشتراك" },
    { name: "description", content: "إدارة جميع الاشتراكات والمشتركين" },
  ];
}

export default function DashboardSubscriptions() {
  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <input
              type="text"
              placeholder="بحث..."
              className="form-input-rtl form-field-empty w-64 text-sm"
            />
            <select className="form-select-sm form-field-empty">
              <option>نص</option>
            </select>
            <select className="form-select-sm form-field-empty">
              <option>تاريخ</option>
            </select>
          </div>
          <button className="p-2 border border-gray-300 rounded-md">📅</button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                #المعرف
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                الاسم
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                البريد الإلكتروني
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                الخطة
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                السعر
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                تاريخ الاشتراك
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                يتجدد في
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                الحالة
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                الإجراءات
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {mockSubscriptions.map((subscription, index) => (
              <tr key={subscription.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {index + 1}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <img
                      src="https://via.placeholder.com/32"
                      alt=""
                      className="w-8 h-8 rounded-full ml-3"
                    />
                    <span className="text-sm font-medium text-gray-900">
                      {subscription.name}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {subscription.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {subscription.plan}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {subscription.price}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {subscription.subscriptionDate}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {subscription.renewsOn}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      subscription.status === "مدفوع"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    • {subscription.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                  <button className="hover:text-gray-600">⋮</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
