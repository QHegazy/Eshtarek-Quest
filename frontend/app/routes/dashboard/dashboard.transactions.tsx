import { useState, useEffect } from "react";
import type { Route } from "./+types/dashboard.transactions";
import { adminService, type AdminTransactionsResponse, type AdminFilters } from "~/services/adminService";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "المعاملات - اشتراك" },
    { name: "description", content: "إدارة جميع المعاملات المالية والمدفوعات" },
  ];
}

export default function DashboardTransactions() {
  const [transactionsData, setTransactionsData] = useState<AdminTransactionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<AdminFilters>({
    page: 1,
    search: "",
    status: "",
    type: "",
  });

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getTransactions(filters);
      setTransactionsData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطأ في تحميل المعاملات");
      console.error("Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [filters]);

  const handleSearch = (searchTerm: string) => {
    setFilters(prev => ({ ...prev, search: searchTerm, page: 1 }));
  };

  const handleStatusFilter = (status: string) => {
    setFilters(prev => ({ ...prev, status: status === "all" ? "" : status, page: 1 }));
  };

  const handleTypeFilter = (type: string) => {
    setFilters(prev => ({ ...prev, type: type === "all" ? "" : type, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const getTransactionTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'payment':
        return "bg-green-100 text-green-800";
      case 'charge':
        return "bg-blue-100 text-blue-800";
      case 'refund':
        return "bg-red-100 text-red-800";
      case 'credit':
        return "bg-purple-100 text-purple-800";
      case 'adjustment':
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTransactionTypeText = (type: string) => {
    switch (type.toLowerCase()) {
      case 'payment':
        return "دفعة";
      case 'charge':
        return "رسوم";
      case 'refund':
        return "استرداد";
      case 'credit':
        return "رصيد";
      case 'adjustment':
        return "تعديل";
      default:
        return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return "bg-green-100 text-green-800";
      case 'pending':
        return "bg-yellow-100 text-yellow-800";
      case 'failed':
        return "bg-red-100 text-red-800";
      case 'cancelled':
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return "مكتمل";
      case 'pending':
        return "معلق";
      case 'failed':
        return "فاشل";
      case 'cancelled':
        return "ملغي";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">جاري التحميل...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-center items-center h-64">
          <div className="text-red-500">خطأ: {error}</div>
        </div>
      </div>
    );
  }

  if (!transactionsData) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">لا توجد بيانات متاحة</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="text-sm text-gray-600">إجمالي المدفوعات</div>
          <div className="text-xl font-bold text-green-600">
            {transactionsData.summary.total_payments} ريال
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="text-sm text-gray-600">إجمالي الرسوم</div>
          <div className="text-xl font-bold text-blue-600">
            {transactionsData.summary.total_charges} ريال
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="text-sm text-gray-600">إجمالي الاستردادات</div>
          <div className="text-xl font-bold text-red-600">
            {transactionsData.summary.total_refunds} ريال
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="text-sm text-gray-600">الصافي</div>
          <div className="text-xl font-bold text-gray-900">
            {transactionsData.summary.net_amount} ريال
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <input
                type="text"
                placeholder="بحث..."
                className="form-input-rtl form-field-empty w-64 text-sm text-gray-600 bg-gray-300"
                value={filters.search || ""}
                onChange={(e) => handleSearch(e.target.value)}
              />
              <select 
                className="form-select-sm form-field-empty text-gray-600 bg-gray-300"
                value={filters.type || "all"}
                onChange={(e) => handleTypeFilter(e.target.value)}
              >
                <option value="all">جميع الأنواع</option>
                <option value="payment">دفعة</option>
                <option value="charge">رسوم</option>
                <option value="refund">استرداد</option>
                <option value="credit">رصيد</option>
                <option value="adjustment">تعديل</option>
              </select>
              <select 
                className="form-select-sm form-field-empty text-gray-600 bg-gray-300"
                value={filters.status || "all"}
                onChange={(e) => handleStatusFilter(e.target.value)}
              >
                <option value="all">جميع الحالات</option>
                <option value="completed">مكتمل</option>
                <option value="pending">معلق</option>
                <option value="failed">فاشل</option>
                <option value="cancelled">ملغي</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">
                إجمالي: {transactionsData.pagination.total_count} معاملة
              </span>
              <button 
                className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
                onClick={fetchTransactions}
                title="تحديث"
              >
                🔄
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المعرف
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المستأجر
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  نوع المعاملة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  المبلغ
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الحالة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  التاريخ
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transactionsData.transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                    لا توجد معاملات
                  </td>
                </tr>
              ) : (
                transactionsData.transactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {transaction.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {transaction.tenant_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTransactionTypeColor(transaction.transaction_type)}`}
                      >
                        {getTransactionTypeText(transaction.transaction_type)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <span className={`${
                        transaction.transaction_type === 'payment' || transaction.transaction_type === 'credit' 
                          ? 'text-green-600' 
                          : transaction.transaction_type === 'refund' 
                          ? 'text-red-600' 
                          : 'text-gray-900'
                      }`}>
                        {transaction.amount} ريال
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(transaction.status)}`}
                      >
                        • {getStatusText(transaction.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(transaction.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      <button className="hover:text-gray-600" title="المزيد من الخيارات">
                        ⋮
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {transactionsData.pagination.total_pages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                صفحة {transactionsData.pagination.current_page} من {transactionsData.pagination.total_pages}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handlePageChange(transactionsData.pagination.current_page - 1)}
                  disabled={!transactionsData.pagination.has_previous}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  السابق
                </button>
                <button
                  onClick={() => handlePageChange(transactionsData.pagination.current_page + 1)}
                  disabled={!transactionsData.pagination.has_next}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  التالي
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
