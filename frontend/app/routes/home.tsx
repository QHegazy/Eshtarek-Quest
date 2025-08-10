import { Link } from "react-router";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    {
      title:
        "Eshtarek - مكان واحد لتنمية الاشتراكات والمدفوعات المتكررة للأعمال",
    },
    {
      name: "description",
      content:
        "نظام إدارة الاشتراكات مصمم لمساعدتك على نمو أعمالك وإدارة المشتركين",
    },
  ];
}

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Content */}
            <div className="text-center lg:text-right">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                مكان واحد لتنمية
                <br />
                <span className="text-blue-600">الاشتراكات والمدفوعات</span>
                <br />
                المتكررة للأعمال
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto lg:mx-0">
                نظام إدارة الاشتراكات مصمم لمساعدتك على نمو أعمالك وإدارة
                المشتركين
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-end">
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors">
                  احصل على عرض مجاني
                </button>
                <Link
                  to="/login"
                  className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-4 rounded-lg font-semibold text-lg transition-colors"
                >
                  تسجيل دخول
                </Link>
              </div>
            </div>

            {/* Dashboard Preview */}
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <div className="mr-4 text-sm text-gray-600">
                      eshtarek.com
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">
                      لوحة التحكم
                    </h3>
                    <div className="flex gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full"></div>
                      <div className="w-8 h-8 bg-gray-100 rounded-full"></div>
                    </div>
                  </div>

                  {/* Stats Cards */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        338
                      </div>
                      <div className="text-sm text-gray-600">
                        إجمالي العملاء
                      </div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        452
                      </div>
                      <div className="text-sm text-gray-600">الاشتراكات</div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        2848
                      </div>
                      <div className="text-sm text-gray-600">الإيرادات</div>
                    </div>
                  </div>

                  {/* Chart Area */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <div className="h-20 flex items-end gap-1">
                      {[40, 60, 35, 80, 45, 70, 55, 90, 65].map((height, i) => (
                        <div
                          key={i}
                          className="bg-blue-400 rounded-t flex-1"
                          style={{ height: `${height}%` }}
                        ></div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full"></div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">اشتراك جديد</div>
                        <div className="text-xs text-gray-500">منذ دقيقتين</div>
                      </div>
                      <div className="text-sm font-semibold text-green-600">
                        +$29
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full"></div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">دفعة مكتملة</div>
                        <div className="text-xs text-gray-500">منذ 5 دقائق</div>
                      </div>
                      <div className="text-sm font-semibold text-green-600">
                        +$99
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              أعمالك بنموذج عمل الاشتراكات أسهل ألف مرة
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              فترة مجانية للتطبيقات. يتم بيع الاشتراكات وإدارة التطبيقات
              المتكررة والتطبيق على المشتركين كل شيء سهولة من نظام واحد
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center text-white">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">إدارة سهلة</h3>
              <p className="text-blue-100">
                إدارة جميع اشتراكاتك ومدفوعاتك من مكان واحد
              </p>
            </div>

            <div className="text-center text-white">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">إدارة العملاء</h3>
              <p className="text-blue-100">
                تتبع عملائك وتفاعلهم مع خدماتك بسهولة
              </p>
            </div>

            <div className="text-center text-white">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M12 2l3.09 6.26L22 9l-5 4.87L18.18 20 12 16.77 5.82 20 7 13.87 2 9l6.91-.74L12 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">تقارير متقدمة</h3>
              <p className="text-blue-100">
                احصل على رؤى عميقة حول أداء أعمالك
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            ابدأ رحلتك مع اشتراك اليوم
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            انضم إلى آلاف الشركات التي تثق في اشتراك لإدارة أعمالها
          </p>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-4 rounded-lg font-semibold text-xl transition-colors">
            ابدأ مجاناً
          </button>
        </div>
      </section>
    </div>
  );
}
