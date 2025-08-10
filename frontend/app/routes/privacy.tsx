import type { Route } from "./+types/privacy";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "سياسة الخصوصية - اشتراك" },
    {
      name: "description",
      content: "سياسة الخصوصية وحماية البيانات في منصة اشتراك",
    },
  ];
}

export default function Privacy() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            سياسة الخصوصية
          </h1>
          <p className="text-lg text-gray-600">آخر تحديث: 10 أغسطس 2025</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-8">
          {/* Introduction */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">مقدمة</h2>
            <p className="text-gray-700 leading-relaxed">
              نحن في منصة اشتراك نقدر خصوصيتك ونلتزم بحماية معلوماتك الشخصية.
              توضح هذه السياسة كيفية جمعنا واستخدامنا وحمايتنا لبياناتك عند
              استخدام خدماتنا.
            </p>
          </section>

          {/* Data Collection */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              المعلومات التي نجمعها
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  المعلومات الشخصية
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  <li>الاسم وعنوان البريد الإلكتروني</li>
                  <li>معلومات الاتصال الأساسية</li>
                  <li>تفضيلات الحساب والإعدادات</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  معلومات الاشتراكات
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  <li>أسماء الخدمات المشترك بها</li>
                  <li>تواريخ التجديد والمبالغ</li>
                  <li>حالة الاشتراكات (نشط/ملغي)</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Data Usage */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              كيف نستخدم معلوماتك
            </h2>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>تقديم خدمات إدارة الاشتراكات</li>
              <li>إرسال تنبيهات التجديد والإشعارات المهمة</li>
              <li>تحسين تجربة المستخدم وتطوير الخدمات</li>
              <li>تقديم الدعم الفني والمساعدة</li>
              <li>إنشاء تقارير وتحليلات مجهولة الهوية</li>
            </ul>
          </section>

          {/* Data Protection */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              حماية البيانات
            </h2>
            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-gray-700 leading-relaxed">
                نستخدم أحدث تقنيات التشفير والأمان لحماية بياناتك. جميع
                المعلومات محفوظة على خوادم آمنة ومشفرة، ولا نشارك معلوماتك
                الشخصية مع أطراف ثالثة دون موافقتك الصريحة.
              </p>
            </div>
          </section>

          {/* Data Sharing */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              مشاركة المعلومات
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              لا نبيع أو نؤجر معلوماتك الشخصية لأطراف ثالثة. قد نشارك معلومات
              محدودة في الحالات التالية:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>عند الحصول على موافقتك الصريحة</li>
              <li>لتقديم الخدمات المطلوبة (مثل معالجة المدفوعات)</li>
              <li>للامتثال للقوانين والأنظمة المعمول بها</li>
              <li>لحماية حقوقنا وحقوق المستخدمين الآخرين</li>
            </ul>
          </section>

          {/* User Rights */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">حقوقك</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-2">الوصول</h3>
                <p className="text-gray-600 text-sm">
                  يمكنك طلب نسخة من بياناتك الشخصية
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-2">التصحيح</h3>
                <p className="text-gray-600 text-sm">
                  يمكنك تحديث أو تصحيح معلوماتك
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-2">الحذف</h3>
                <p className="text-gray-600 text-sm">
                  يمكنك طلب حذف حسابك وبياناتك
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-2">النقل</h3>
                <p className="text-gray-600 text-sm">
                  يمكنك طلب نقل بياناتك لخدمة أخرى
                </p>
              </div>
            </div>
          </section>

          {/* Cookies */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              ملفات تعريف الارتباط
            </h2>
            <p className="text-gray-700 leading-relaxed">
              نستخدم ملفات تعريف الارتباط لتحسين تجربتك وحفظ تفضيلاتك. يمكنك
              التحكم في هذه الملفات من خلال إعدادات المتصفح الخاص بك.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              تواصل معنا
            </h2>
            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-gray-700 mb-4">
                إذا كان لديك أي أسئلة حول سياسة الخصوصية، يمكنك التواصل معنا:
              </p>
              <div className="space-y-2 text-gray-700">
                <p>📧 البريد الإلكتروني: privacy@eshtarek.com</p>
                <p>📱 الهاتف: +966 50 123 4567</p>
              </div>
            </div>
          </section>

          {/* Updates */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              تحديثات السياسة
            </h2>
            <p className="text-gray-700 leading-relaxed">
              قد نقوم بتحديث هذه السياسة من وقت لآخر. سنقوم بإشعارك بأي تغييرات
              مهمة عبر البريد الإلكتروني أو من خلال إشعار في المنصة.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
