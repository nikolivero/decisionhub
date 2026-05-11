import type { UserProfile, UserRole } from "@/types/user";

const avatarColors = [
  "bg-emerald-500",
  "bg-amber-500",
  "bg-sky-500",
  "bg-rose-500",
  "bg-violet-500",
  "bg-cyan-500"
] as const;

export function getInitials(name: string, fallbackEmail?: string) {
  const source = name.trim() || fallbackEmail?.split("@")[0] || "Usuario";
  const parts = source
    .split(/[\s._-]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return "US";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function getDisplayNameFromEmail(email: string) {
  const localPart = email.split("@")[0] ?? "usuario";
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export function buildInvitedUser(
  invite: {
    name?: string;
    email: string;
    role: UserRole;
  },
  index = 0
): UserProfile {
  const normalizedEmail = invite.email.trim().toLowerCase();
  const resolvedName = invite.name?.trim() || getDisplayNameFromEmail(normalizedEmail);

  return {
    id: `user-${crypto.randomUUID()}`,
    name: resolvedName,
    email: normalizedEmail,
    role: invite.role,
    color: avatarColors[index % avatarColors.length],
    initials: getInitials(resolvedName, normalizedEmail)
  };
}

export function dedupeTeamMembers(members: UserProfile[]) {
  const seen = new Set<string>();
  return members.filter((member) => {
    const key = member.email.trim().toLowerCase();
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}
