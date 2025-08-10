import type { Route } from "./+types/dashboard.plans";
import { RoleBasedPlansManager } from "~/components/RoleBasedPlansManager";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "خطط الاشتراك - اشتراك" },
    { name: "description", content: "إدارة وتحرير خطط الاشتراك المختلفة" },
  ];
}

export default function DashboardPlans() {
  return (
    <div className="-m-6">
      <RoleBasedPlansManager />
    </div>
  );
}
