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
  route("dashboard", "routes/dashboard.tsx", [
    index("routes/dashboard._index.tsx"),
    route("subscriptions", "routes/dashboard.subscriptions.tsx"),
    route("plans", "routes/dashboard.plans.tsx"),
    route("settings", "routes/dashboard.settings.tsx"),
  ]),
  // Catch-all route for development tools and unknown paths
  route("*", "routes/404.tsx"),
] satisfies RouteConfig;
