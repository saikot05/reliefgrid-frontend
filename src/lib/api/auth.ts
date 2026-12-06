import { apiFetch, setAccessToken } from './client';

export type GlobalRole = 'SYSTEM_ADMIN' | 'USER';

export type OrgRole =
  | 'EMERGENCY_COORDINATOR'
  | 'RELIEF_ORG'
  | 'SHELTER_MANAGER'
  | 'VOLUNTEER';

export type EffectiveRole = GlobalRole | OrgRole;

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  global_role: GlobalRole;
  is_active: boolean;
}

export interface UserMembership {
  id: string;
  organization_id: string;
  role: OrgRole;
  is_active: boolean;
  organization?: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface MeResponse {
  user: AuthUser;
  memberships: UserMembership[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const res = await apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: input,
    skipAuthRefresh: true,
  });
  setAccessToken(res.accessToken);
  return res;
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const res = await apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: input,
    skipAuthRefresh: true,
  });
  setAccessToken(res.accessToken);
  return res;
}

export async function refresh(): Promise<AuthResponse> {
  const res = await apiFetch<AuthResponse>('/auth/refresh', {
    method: 'POST',
    body: {},
    skipAuthRefresh: true,
  });
  setAccessToken(res.accessToken);
  return res;
}

export async function logout(): Promise<void> {
  try {
    await apiFetch<void>('/auth/logout', {
      method: 'POST',
      body: {},
      skipAuthRefresh: true,
    });
  } finally {
    setAccessToken(null);
  }
}

export async function me(): Promise<MeResponse> {
  return apiFetch<MeResponse>('/auth/me', {
    method: 'GET',
  });
}
