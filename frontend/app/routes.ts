import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  route("/", "components/layout.tsx", [
    index("routes/home.tsx"),
    route("about", "routes/about.tsx"),
    route("contact", "routes/contact.tsx"),
    route("login", "routes/login.tsx"),
    route("register", "routes/register.tsx"),
    route("privacy", "routes/privacy.tsx"),
    route("terms", "routes/terms.tsx"),
  ]),
  route("dashboard", "routes/dashboard/dashboard.tsx", [
    index("routes/dashboard/dashboard._index.tsx"),
    route("subscriptions", "routes/dashboard/dashboard.subscriptions.tsx"),
    route("plans", "routes/dashboard/dashboard.plans.tsx"),
    route("settings", "routes/dashboard/dashboard.settings.tsx"),
    route("billing", "routes/dashboard/dashboard.billing.tsx"),
    route("users", "routes/dashboard/dashboard.users.tsx"),
    route("tenants", "routes/dashboard/dashboard.tenants.tsx"),
    route("transactions", "routes/dashboard/dashboard.transactions.tsx"),
  ]),
  route("*", "routes/404.tsx"),
] satisfies RouteConfig;
