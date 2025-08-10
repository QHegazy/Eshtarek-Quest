import { useState, useEffect, useCallback, useMemo } from "react";

interface UserRole {
  role_level: number;
}

interface UserRoleHook {
  userRole: UserRole | null;
  loading: boolean;
  error: string | null;
  isSuperUser: boolean;
  isTenantAdmin: boolean;
  isTenantUser: boolean;
  roleName: string | null;
  fetchUserRole: () => Promise<void>;
}

const ROLES = {
  SUPER_USER: 3,
  TENANT_USER: 10,
  TENANT_ADMIN: 20,
  NONE: 0,
} as const;

const ROLE_NAME_MAP: Record<number, string> = {
  [ROLES.SUPER_USER]: "Super User",
  [ROLES.TENANT_ADMIN]: "Tenant Admin",
  [ROLES.TENANT_USER]: "Tenant User",
};

function decodeJWT(token: string): any | null {
  try {
    const payload = token.split(".")[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export function useUserRole(): UserRoleHook {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserRole = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const getRoleFromStorage = (key: string): number | null => {
        const item = localStorage.getItem(key);
        if (!item) return null;
        try {
          const data =
            key === "access_token" ? decodeJWT(item) : JSON.parse(item);
          return typeof data?.role_level !== "undefined"
            ? Number(data.role_level)
            : null;
        } catch {
          return null;
        }
      };

      const roleLevel =
        getRoleFromStorage("access_token") ??
        getRoleFromStorage("user") ??
        ROLES.NONE;
      setUserRole({ role_level: roleLevel });
    } catch (err: any) {
      setError(err?.message ?? "An unknown error occurred");
      setUserRole({ role_level: ROLES.NONE });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserRole();
  }, [fetchUserRole]);

  const roleLevel = userRole?.role_level ?? ROLES.NONE;
  console.log("User role level:", roleLevel);

  const isSuperUser = useMemo(() => roleLevel >= ROLES.SUPER_USER, [roleLevel]);
  const isTenantAdmin = useMemo(
    () => roleLevel >= ROLES.TENANT_ADMIN,
    [roleLevel]
  );
  const isTenantUser = useMemo(
    () => roleLevel >= ROLES.TENANT_USER && roleLevel < ROLES.TENANT_ADMIN,
    [roleLevel]
  );

  const roleName = useMemo(
    () => ROLE_NAME_MAP[roleLevel] ?? "Unknown",
    [roleLevel]
  );
  console.log("Role name:", roleName);


  return {
    userRole,
    loading,
    error,
    fetchUserRole,
    isSuperUser,
    isTenantAdmin,
    isTenantUser,
    roleName,
  };
}
