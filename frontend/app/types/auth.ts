interface RegisterForm {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password_confirm: string;
}

interface LoginForm {
  username: string;
  password: string;
}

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
  tenant_role_level?: number;
  is_superuser?: boolean;

}

interface LoginResponse {
  user: User;
  access: string;
  refresh: string;
  message: string;
}

interface UserResponse {
  user: User;
  access: string;
  refresh: string;
}

export type { RegisterForm, LoginForm, User, UserResponse, LoginResponse };
