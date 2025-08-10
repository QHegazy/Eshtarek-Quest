import type { Route } from "./+types/about";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "حول المنصة - اشتراك" },
    {
      name: "description",
      content: "تعرف على منصة اشتراك ورسالتنا في تبسيط إدارة الاشتراكات",
    },
  ];
}

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-xl">
              <span className="text-white font-bold text-3xl">ا</span>
            </div>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-6">
            حول منصة اشتراك
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            نحن في رحلة لتبسيط إدارة الاشتراكات وجعلها أكثر ذكاءً وفعالية للجميع
          </p>
        </div>

        {/* Story & Mission */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
              <span className="text-2xl">📖</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">قصتنا</h2>
            <p className="text-gray-600 leading-relaxed text-lg">
              وُلدت منصة اشتراك من الإحباط الذي نواجهه جميعاً في إدارة
              الاشتراكات المتعددة عبر منصات مختلفة. أدركنا أن الناس بحاجة إلى حل
              مركزي لتتبع وإدارة وتحسين نفقاتهم المتكررة بطريقة ذكية وسهلة.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-6">
              <span className="text-2xl">🎯</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">رسالتنا</h2>
            <p className="text-gray-600 leading-relaxed text-lg">
              تمكين الأفراد والشركات من الحصول على رؤية شاملة والتحكم الكامل في
              نفقات اشتراكاتهم، مما يساعدهم على اتخاذ قرارات مدروسة وتوفير المال
              بطريقة ذكية.
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-12 text-white mb-16">
          <h2 className="text-4xl font-bold text-center mb-12">
            لماذا تختار اشتراك؟
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white text-lg">✓</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">
                  تتبع شامل للاشتراكات
                </h3>
                <p className="text-blue-100">
                  متابعة جميع اشتراكاتك عبر كافة المنصات في مكان واحد
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white text-lg">✓</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">تنبيهات ذكية</h3>
                <p className="text-blue-100">
                  إشعارات تلقائية لتجديد الاشتراكات وانتهاء الفترات المجانية
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white text-lg">✓</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">تحليلات مفصلة</h3>
                <p className="text-blue-100">
                  رؤى عميقة حول أنماط الإنفاق وتوصيات لتوفير المال
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-white text-lg">✓</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">أمان وخصوصية</h3>
                <p className="text-blue-100">
                  حماية عالية لبياناتك مع التركيز على الخصوصية التامة
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-12">
            قيمنا الأساسية
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">🔒</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">الأمان</h3>
              <p className="text-gray-600">
                نحمي بياناتك بأعلى معايير الأمان والتشفير
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">⚡</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">البساطة</h3>
              <p className="text-gray-600">
                واجهة سهلة الاستخدام تجعل إدارة الاشتراكات أمراً بسيطاً
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">🎯</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">الدقة</h3>
              <p className="text-gray-600">
                معلومات دقيقة وتحليلات موثوقة لاتخاذ قرارات صحيحة
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
