interface BillingMessagesProps {
  loading?: boolean;
  error?: string | null;
  createSuccess?: boolean;
  onRetry?: () => void;
}

export function BillingMessages({
  loading,
  error,
  createSuccess,
  onRetry,
}: BillingMessagesProps) {
  return (
    <>
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">جاري تحميل البيانات...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-2 text-red-600 hover:text-red-800 underline"
            >
              إعادة المحاولة
            </button>
          )}
        </div>
      )}

      {createSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800">تم إنشاء المعاملة بنجاح!</p>
        </div>
      )}
    </>
  );
}
