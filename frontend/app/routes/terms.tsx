import type { Route } from "./+types/terms";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "الشروط والأحكام - اشتراك" },
    {
      name: "description",
      content: "شروط وأحكام استخدام منصة اشتراك لإدارة الاشتراكات",
    },
  ];
}

export default function Terms() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            الشروط والأحكام
          </h1>
          <p className="text-lg text-gray-600">آخر تحديث: 10 أغسطس 2025</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-8">
          {/* Introduction */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">مقدمة</h2>
            <p className="text-gray-700 leading-relaxed">
              مرحباً بك في منصة اشتراك. باستخدامك لخدماتنا، فإنك توافق على
              الالتزام بهذه الشروط والأحكام. يرجى قراءتها بعناية قبل استخدام
              المنصة.
            </p>
          </section>

          {/* Service Description */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              وصف الخدمة
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              منصة اشتراك هي خدمة إدارة الاشتراكات التي تساعدك على:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2">
              <li>تتبع جميع اشتراكاتك في مكان واحد</li>
              <li>الحصول على تنبيهات التجديد والانتهاء</li>
              <li>تحليل أنماط الإنفاق وتوفير المال</li>
              <li>إدارة الميزانية المخصصة للاشتراكات</li>
            </ul>
          </section>

          {/* User Responsibilities */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              مسؤوليات المستخدم
            </h2>
            <div className="space-y-4">
              <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-400">
                <h3 className="font-semibold text-gray-800 mb-2">
                  استخدام مسؤول
                </h3>
                <p className="text-gray-700 text-sm">
                  يجب استخدام المنصة بطريقة قانونية ومسؤولة دون الإضرار بالآخرين
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-800">
                  التزاماتك كمستخدم:
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>تقديم معلومات صحيحة ودقيقة</li>
                  <li>الحفاظ على سرية بيانات تسجيل الدخول</li>
                  <li>عدم مشاركة حسابك مع أشخاص آخرين</li>
                  <li>الإبلاغ عن أي استخدام غير مصرح به</li>
                  <li>احترام حقوق الملكية الفكرية</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Account Terms */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              شروط الحساب
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-3">
                  إنشاء الحساب
                </h3>
                <ul className="text-gray-700 text-sm space-y-1">
                  <li>• يجب أن تكون 18 سنة أو أكثر</li>
                  <li>• معلومات صحيحة ومحدثة</li>
                  <li>• حساب واحد لكل شخص</li>
                </ul>
              </div>

              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-3">
                  أمان الحساب
                </h3>
                <ul className="text-gray-700 text-sm space-y-1">
                  <li>• كلمة مرور قوية</li>
                  <li>• تفعيل المصادقة الثنائية</li>
                  <li>• تحديث البيانات بانتظام</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Payment Terms */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              شروط الدفع والاشتراك
            </h2>
            <div className="space-y-4">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-3">
                  الخطط المدفوعة
                </h3>
                <ul className="text-gray-700 space-y-2">
                  <li>• الدفع مقدماً للفترة المحددة</li>
                  <li>• التجديد التلقائي ما لم يتم الإلغاء</li>
                  <li>• إشعار مسبق بـ 7 أيام قبل التجديد</li>
                  <li>• إمكانية الإلغاء في أي وقت</li>
                </ul>
              </div>

              <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-400">
                <h3 className="font-semibold text-gray-800 mb-2">
                  سياسة الاسترداد
                </h3>
                <p className="text-gray-700 text-sm">
                  يمكن طلب استرداد كامل خلال 14 يوم من تاريخ الاشتراك. بعد هذه
                  المدة، لا يمكن استرداد المبالغ المدفوعة.
                </p>
              </div>
            </div>
          </section>

          {/* Prohibited Uses */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              الاستخدامات المحظورة
            </h2>
            <div className="bg-red-50 p-6 rounded-lg">
              <p className="text-gray-700 mb-4">يُحظر استخدام المنصة في:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>أي أنشطة غير قانونية أو احتيالية</li>
                <li>انتهاك حقوق الآخرين أو خصوصيتهم</li>
                <li>نشر محتوى ضار أو مسيء</li>
                <li>محاولة اختراق أو تعطيل النظام</li>
                <li>استخدام برامج آلية أو روبوتات</li>
              </ul>
            </div>
          </section>

          {/* Intellectual Property */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              الملكية الفكرية
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              جميع المحتويات والتصاميم والبرمجيات في المنصة محمية بحقوق الطبع
              والنشر وحقوق الملكية الفكرية. لا يجوز نسخ أو توزيع أو تعديل أي جزء
              من المنصة دون إذن كتابي مسبق.
            </p>
          </section>

          {/* Limitation of Liability */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              حدود المسؤولية
            </h2>
            <div className="bg-yellow-50 p-6 rounded-lg">
              <p className="text-gray-700 leading-relaxed">
                نحن نبذل قصارى جهدنا لتقديم خدمة موثوقة، لكننا لا نضمن عدم
                انقطاع الخدمة أو خلوها من الأخطاء. مسؤوليتنا محدودة بقيمة
                الاشتراك المدفوع، ولا نتحمل مسؤولية أي أضرار غير مباشرة.
              </p>
            </div>
          </section>

          {/* Service Availability */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              توفر الخدمة
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-2">هدفنا</h3>
                <p className="text-gray-600 text-sm">
                  نسعى لتوفير الخدمة 99.9% من الوقت
                </p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-2">الصيانة</h3>
                <p className="text-gray-600 text-sm">
                  إشعار مسبق بأعمال الصيانة المجدولة
                </p>
              </div>
            </div>
          </section>

          {/* Termination */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              إنهاء الخدمة
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  إنهاء من جانبك
                </h3>
                <p className="text-gray-700">
                  يمكنك إلغاء حسابك في أي وقت من خلال إعدادات الحساب أو التواصل
                  معنا.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  إنهاء من جانبنا
                </h3>
                <p className="text-gray-700">
                  نحتفظ بالحق في إنهاء الحسابات التي تنتهك هذه الشروط مع إشعار
                  مسبق.
                </p>
              </div>
            </div>
          </section>

          {/* Changes to Terms */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              تعديل الشروط
            </h2>
            <p className="text-gray-700 leading-relaxed">
              نحتفظ بالحق في تعديل هذه الشروط في أي وقت. سنقوم بإشعارك بأي
              تغييرات مهمة قبل 30 يوماً من دخولها حيز التنفيذ. استمرارك في
              استخدام الخدمة يعني موافقتك على الشروط المحدثة.
            </p>
          </section>

          {/* Governing Law */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              القانون المطبق
            </h2>
            <p className="text-gray-700 leading-relaxed">
              تخضع هذه الشروط لقوانين المملكة العربية السعودية، وأي نزاعات تُحل
              وفقاً للأنظمة المعمول بها في المملكة.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              تواصل معنا
            </h2>
            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-gray-700 mb-4">
                لأي استفسارات حول هذه الشروط والأحكام:
              </p>
              <div className="space-y-2 text-gray-700">
                <p>📧 البريد الإلكتروني: legal@eshtarek.com</p>
                <p>📱 الهاتف: +966 50 123 4567</p>
                <p>🏢 العنوان: الرياض، المملكة العربية السعودية</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
