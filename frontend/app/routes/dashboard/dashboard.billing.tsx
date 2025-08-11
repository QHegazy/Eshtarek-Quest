import { useState, useEffect } from "react";
import { billingService } from "~/services/billingService";
import { useAuth } from "~/hooks/useAuth";
import { useUserRole } from "~/hooks/useUserRole";
import type {
  TenantBalance,
  PaymentTransaction,
  CreateTransactionRequest,
  BillingChoices,
} from "~/services/billingService";
import { BillingTabs } from "~/components/billing/BillingTabs";
import { BillingMessages } from "~/components/billing/BillingMessages";
import { BillingOverview } from "~/components/billing/BillingOverview";
import { TransactionsTable } from "~/components/billing/TransactionsTable";
import { CreateTransactionForm } from "~/components/billing/CreateTransactionForm";

export default function DashboardBilling() {
  const { user } = useAuth();
  const { isTenantAdmin, loading: roleLoading } = useUserRole();

  // State management
  const [balance, setBalance] = useState<TenantBalance | null>(null);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [billingChoices, setBillingChoices] = useState<BillingChoices | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [activeTab, setActiveTab] = useState<
    "overview" | "transactions" | "create"
  >("overview");

  // Transaction creation form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState<CreateTransactionRequest>({
    transaction_type: "payment",
    amount: 0,
    payment_method: "credit_card",
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
    status: "",
    transaction_type: "",
  });

  useEffect(() => {
    if (isTenantAdmin && user?.tenant_id && !roleLoading) {
      fetchBillingData();
      fetchBillingChoices();
    }
  }, [isTenantAdmin, user?.tenant_id, roleLoading]);

  const fetchBillingData = async () => {
    if (!user?.tenant_id) return;

    setLoading(true);
    setError(null);
    try {
      // Fetch balance and transactions in parallel
      const [balanceData, transactionsData] = await Promise.all([
        billingService.getTenantBalance(user.tenant_id),
        billingService.getTenantTransactions(user.tenant_id, {
          page: currentPage,
          limit: 10,
          status: filters.status || undefined,
        }),
      ]);

      setBalance(balanceData);
      setTransactions(transactionsData.results);
      setTotalCount(transactionsData.count);

      // Debug log to check if transactions are being received
      console.log(
        "Transactions received:",
        transactionsData.results?.length || 0,
        transactionsData.results
      );
    } catch (err) {
      setError("فشل في تحميل بيانات الفواتير");
      console.error("Error fetching billing data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBillingChoices = async () => {
    try {
      const choices = await billingService.getBillingChoices();
      setBillingChoices(choices);
    } catch (err) {
      console.error("Error fetching billing choices:", err);
    }
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.tenant_id) return;

    setCreateLoading(true);
    setError(null);
    setCreateSuccess(false);

    try {
      await billingService.createTransaction(user.tenant_id, createForm);
      setCreateSuccess(true);
      setShowCreateForm(false);

      // Reset form
      setCreateForm({
        transaction_type: "payment",
        amount: 0,
        payment_method: "credit_card",
      });

      // Refresh data
      fetchBillingData();

      // Hide success message after 3 seconds
      setTimeout(() => setCreateSuccess(false), 3000);
    } catch (err) {
      setError("فشل في إنشاء المعاملة");
      console.error("Error creating transaction:", err);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleFormChange = (
    field: keyof CreateTransactionRequest,
    value: string | number
  ) => {
    setCreateForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (roleLoading) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">💳</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          جاري التحميل...
        </h3>
      </div>
    );
  }

  if (!isTenantAdmin) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">💳</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          الفواتير والمدفوعات
        </h3>
        <p className="text-gray-600">لا توجد صلاحيات لعرض بيانات الفواتير</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          الفواتير والمدفوعات
        </h1>
        <p className="text-gray-600">إدارة المعاملات المالية والرصيد</p>
      </div>

      <BillingTabs activeTab={activeTab} onTabChange={setActiveTab} />

      <BillingMessages
        loading={loading}
        error={error}
        createSuccess={createSuccess}
        onRetry={fetchBillingData}
      />

      {activeTab === "overview" && balance && (
        <BillingOverview balance={balance} />
      )}

      {activeTab === "transactions" && (
        <TransactionsTable transactions={transactions} loading={loading} />
      )}

      {activeTab === "create" && (
        <CreateTransactionForm
          createForm={createForm}
          billingChoices={billingChoices}
          createLoading={createLoading}
          onSubmit={handleCreateTransaction}
          onChange={handleFormChange}
        />
      )}
    </div>
  );
}
