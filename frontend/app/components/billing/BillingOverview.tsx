import type { TenantBalance } from "~/services/billingService";

interface BillingOverviewProps {
  balance: TenantBalance;
}

export function BillingOverview({ balance }: BillingOverviewProps) {
  const formatAmount = (amount: string) => {
    return parseFloat(amount).toLocaleString("ar-SA", {
      style: "currency",
      currency: "SAR",
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case "payment":
        return "دفعة";
      case "charge":
        return "رسوم";
      case "refund":
        return "استرداد";
      case "credit":
        return "رصيد";
      case "adjustment":
        return "تعديل";
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            الرصيد الحالي
          </h3>
          <p className="text-3xl font-bold text-blue-600">
            {formatAmount(balance.current_balance)}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-2">حد الائتمان</h3>
          <p className="text-3xl font-bold text-green-600">
            {formatAmount(balance.credit_limit)}
          </p>
        </div>

      </div>

      {/* Recent Transactions */}
      {balance.recent_transactions && balance.recent_transactions.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              آخر المعاملات
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {balance.recent_transactions.slice(0, 5).map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">
                        {getTransactionTypeLabel(transaction.transaction_type)}
                      </span>
                      <span className="text-sm font-bold text-gray-900">
                        {formatAmount(transaction.amount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-500">
                        {transaction.payment_method}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatDate(transaction.created_at)}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      رقم المرجع: {transaction.reference_id}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
