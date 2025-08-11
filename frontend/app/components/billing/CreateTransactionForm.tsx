import type {
  CreateTransactionRequest,
  BillingChoices,
} from "~/services/billingService";
import { InputField, SelectField } from "~/components/FormField";

interface CreateTransactionFormProps {
  createForm: CreateTransactionRequest;
  billingChoices: BillingChoices | null;
  createLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onChange: (
    field: keyof CreateTransactionRequest,
    value: string | number
  ) => void;
}

export function CreateTransactionForm({
  createForm,
  billingChoices,
  createLoading,
  onSubmit,
  onChange,
}: CreateTransactionFormProps) {
  if (!billingChoices) {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            إضافة معاملة جديدة
          </h2>
        </div>
        <div className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">جاري تحميل خيارات النموذج...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">
          إضافة معاملة جديدة
        </h2>
      </div>

      <form onSubmit={onSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SelectField
            label="نوع المعاملة"
            name="transaction_type"
            value={createForm.transaction_type}
            onChange={(e) =>
              onChange("transaction_type", e.target.value as any)
            }
            options={billingChoices.transaction_types}
            required
          />

          <InputField
            label="المبلغ"
            name="amount"
            type="number"
            value={createForm.amount}
            onChange={(e) =>
              onChange("amount", parseFloat(e.target.value) || 0)
            }
            required
            min={0}
            dir="ltr"
          />

          <SelectField
            label="طريقة الدفع"
            name="payment_method"
            value={createForm.payment_method}
            onChange={(e) => onChange("payment_method", e.target.value as any)}
            options={billingChoices.payment_methods}
            required
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={createLoading}
          >
            {createLoading ? "جاري الإنشاء..." : "إنشاء المعاملة"}
          </button>
        </div>
      </form>
    </div>
  );
}
