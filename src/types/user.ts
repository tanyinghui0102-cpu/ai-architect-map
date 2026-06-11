export type UserRole = "architect" | "demander";

export interface User {
  id: string;
  loginEmail: string;
  passwordHash: string;
  role: UserRole;
  memberId?: string;
  displayName?: string;
  company?: string;
  createdAt: string;
}

export interface RegisterPayload {
  role: UserRole;
  loginEmail: string;
  password: string;
  name: string;
  title: string;
  location: string;
  org: string;
  research: string;
  skills: string;
  projects: string;
  advantages: string;
  needs: string;
  wechat?: string;
  email?: string;
  phone?: string;
  github?: string;
  company?: string;
}

export interface LoginPayload {
  loginEmail: string;
  password: string;
}

export interface AuthUser {
  id: string;
  loginEmail: string;
  role: UserRole;
  memberId?: string;
  displayName?: string;
  company?: string;
}

export function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    loginEmail: user.loginEmail,
    role: user.role ?? (user.memberId ? "architect" : "demander"),
    memberId: user.memberId,
    displayName: user.displayName,
    company: user.company,
  };
}
