interface BillingTabsProps {
  activeTab: "overview" | "transactions" | "create";
  onTabChange: (tab: "overview" | "transactions" | "create") => void;
}

export function BillingTabs({ activeTab, onTabChange }: BillingTabsProps) {
  const tabs = [
    { id: "overview" as const, label: "نظرة عامة" },
    { id: "transactions" as const, label: "المعاملات" },
    { id: "create" as const, label: "إضافة معاملة" },
  ];

  return (
    <div className="border-b border-gray-200 mb-6">
      <nav className="-mb-px flex space-x-8 space-x-reverse">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === tab.id
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
