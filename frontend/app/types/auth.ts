interface RegisterForm {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password_confirm: string;
}

type LoginCredentials =
  | {
      email: string;
      password: string;
    }
  | {
      username: string;
      password: string;
    };

interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  date_joined: string;
  is_active: boolean;
  // Optional role fields that may come from backend
  role_level?: number;
  is_superuser?: boolean;
  // Tenant information from JWT
  tenant_id?: string;
}

interface LoginResponse {
  user: Omit<User, "password">;
  access: string;
  refresh: string;
  message?: string;
}

interface UserResponse {
  user: User;
  access: string;
  refresh: string;
  message?: string;
}

export type {
  RegisterForm,
  LoginCredentials,
  User,
  UserResponse,
  LoginResponse,
};
