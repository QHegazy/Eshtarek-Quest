import { Link } from "react-router";
import type { Route } from "./+types/404";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "الصفحة غير موجودة - اشتراك" },
    { name: "description", content: "الصفحة المطلوبة غير موجودة" },
  ];
}

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4">
      <div className="text-center" dir="rtl">
        <div className="mb-8">
          <div className="text-9xl font-bold text-blue-600 mb-4">404</div>
          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          الصفحة غير موجودة
        </h1>

        <p className="text-xl text-gray-600 mb-8 max-w-md mx-auto">
          عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها إلى مكان آخر
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-lg"
          >
            العودة للرئيسية
          </Link>

          <Link
            to="/about"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-8 py-3 rounded-lg font-medium transition-all duration-200"
          >
            حول المنصة
          </Link>
        </div>

        <div className="mt-12 text-gray-500">
          <p className="text-sm">
            إذا كنت تعتقد أن هذا خطأ، يرجى{" "}
            <a
              href="mailto:support@eshtarek.com"
              className="text-blue-600 hover:text-blue-700 underline"
            >
              التواصل معنا
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
