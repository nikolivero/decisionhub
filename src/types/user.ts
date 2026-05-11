export type UserRole = "admin" | "editor" | "reviewer" | "expert";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  color: string;
  initials: string;
}
