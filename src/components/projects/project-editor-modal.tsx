"use client";

import { useEffect, useMemo, useState } from "react";
import { MailPlus, Trash2, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { buildInvitedUser, dedupeTeamMembers, getInitials } from "@/lib/projects/team";
import type { ProjectSetupInput } from "@/types/project";
import type { UserProfile, UserRole } from "@/types/user";

type ProjectEditorModalProps = {
  mode: "create" | "edit";
  currentUser: UserProfile;
  initialValue?: ProjectSetupInput | null;
  ownerId?: string;
  onClose: () => void;
  onSubmit: (input: ProjectSetupInput) => void;
};

type CollaborationMode = "single" | "team";

const roleOptions: Array<{ value: UserRole; label: string }> = [
  { value: "editor", label: "Editor" },
  { value: "expert", label: "Experto" },
  { value: "reviewer", label: "Revisor" },
  { value: "admin", label: "Administrador" }
];

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function ProjectEditorModal({
  mode,
  currentUser,
  initialValue,
  ownerId,
  onClose,
  onSubmit
}: ProjectEditorModalProps) {
  const initialMembers = useMemo(
    () => dedupeTeamMembers(initialValue?.team?.length ? initialValue.team : [currentUser]),
    [currentUser, initialValue?.team]
  );
  const resolvedOwnerId = ownerId ?? currentUser.id;
  const owner = initialMembers.find((member) => member.id === resolvedOwnerId) ?? currentUser;

  const [name, setName] = useState(initialValue?.name ?? "");
  const [description, setDescription] = useState(initialValue?.description ?? "");
  const [objective, setObjective] = useState(initialValue?.objective ?? "");
  const [collaborationMode, setCollaborationMode] = useState<CollaborationMode>(
    initialMembers.length > 1 ? "team" : "single"
  );
  const [members, setMembers] = useState<UserProfile[]>(initialMembers);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<UserRole>("editor");
  const [error, setError] = useState("");

  useEffect(() => {
    const nextMembers = dedupeTeamMembers(initialValue?.team?.length ? initialValue.team : [currentUser]);
    setName(initialValue?.name ?? "");
    setDescription(initialValue?.description ?? "");
    setObjective(initialValue?.objective ?? "");
    setMembers(nextMembers);
    setCollaborationMode(nextMembers.length > 1 ? "team" : "single");
    setInviteName("");
    setInviteEmail("");
    setInviteRole("editor");
    setError("");
  }, [currentUser, initialValue]);

  const canSubmit = name.trim().length > 0 && objective.trim().length > 0;
  const visibleMembers = collaborationMode === "single" ? [owner] : members;

  const addInvite = () => {
    const normalizedEmail = inviteEmail.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      setError("Ingresa un correo válido para la invitación.");
      return;
    }

    if (members.some((member) => member.email.trim().toLowerCase() === normalizedEmail)) {
      setError("Ese correo ya forma parte del proyecto.");
      return;
    }

    const nextMember = buildInvitedUser(
      {
        name: inviteName.trim(),
        email: normalizedEmail,
        role: inviteRole
      },
      members.length
    );

    setMembers((current) => [...current, nextMember]);
    setInviteName("");
    setInviteEmail("");
    setInviteRole("editor");
    setError("");
    setCollaborationMode("team");
  };

  const removeMember = (memberId: string) => {
    if (memberId === resolvedOwnerId) {
      return;
    }

    setMembers((current) => current.filter((member) => member.id !== memberId));
  };

  const submit = () => {
    if (!canSubmit) {
      setError("El proyecto debe tener al menos nombre y objetivo.");
      return;
    }

    const team = collaborationMode === "single" ? [owner] : dedupeTeamMembers([owner, ...members.filter((member) => member.id !== resolvedOwnerId)]);

    onSubmit({
      name: name.trim(),
      description: description.trim() || "Proyecto listo para estructurar objetivo, criterios y alternativas.",
      objective: objective.trim(),
      team
    });
  };

  return (
    <div className="themed-overlay fixed inset-0 z-[150] flex items-center justify-center px-4 py-6">
      <button type="button" className="absolute inset-0" onClick={onClose} aria-label="Cerrar editor de proyecto" />
      <div className="themed-modal relative z-[151] max-h-[92vh] w-full max-w-4xl overflow-hidden">
        <div
          className="flex items-start justify-between border-b px-6 py-5"
          style={{ borderColor: "color-mix(in srgb, var(--app-border) 88%, transparent)" }}
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
              {mode === "create" ? "Nuevo proyecto" : "Editar proyecto"}
            </p>
            <h2 className="mt-2 font-display text-3xl" style={{ color: "var(--app-card-foreground)" }}>
              {mode === "create" ? "Configurar proyecto" : "Metadatos y equipo"}
            </h2>
          </div>
          <Button variant="ghost" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid max-h-[calc(92vh-92px)] gap-0 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-h-0 overflow-y-auto px-6 py-6">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <label className="themed-label text-sm">Nombre del proyecto</label>
                <input
                  className="themed-field rounded-2xl px-4 py-3 text-sm"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ej. Priorización de infraestructura comunal"
                />
              </div>

              <div className="grid gap-2">
                <label className="themed-label text-sm">Descripción</label>
                <textarea
                  className="themed-textarea min-h-24 rounded-2xl px-4 py-3 text-sm"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Contexto breve del proyecto de decisión."
                />
              </div>

              <div className="grid gap-2">
                <label className="themed-label text-sm">Objetivo de decisión</label>
                <textarea
                  className="themed-textarea min-h-24 rounded-2xl px-4 py-3 text-sm"
                  value={objective}
                  onChange={(event) => setObjective(event.target.value)}
                  placeholder="Define qué debe decidir este proyecto."
                />
              </div>

              <div className="themed-muted-surface rounded-[24px] p-5">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" style={{ color: "var(--app-primary)" }} />
                  <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                    Tipo de trabajo
                  </p>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <button
                    type="button"
                    className="rounded-[20px] border px-4 py-4 text-left transition"
                    style={
                      collaborationMode === "single"
                        ? {
                            borderColor: "var(--app-primary)",
                            backgroundColor: "color-mix(in srgb, var(--app-primary) 10%, transparent)"
                          }
                        : {
                            borderColor: "color-mix(in srgb, var(--app-border) 88%, transparent)",
                            backgroundColor: "var(--app-card)"
                          }
                    }
                    onClick={() => setCollaborationMode("single")}
                  >
                    <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                      Unipersonal
                    </p>
                    <p className="mt-1 text-xs leading-6" style={{ color: "var(--app-muted-foreground)" }}>
                      Solo tú trabajas inicialmente. Luego podrás invitar personas cuando lo necesites.
                    </p>
                  </button>
                  <button
                    type="button"
                    className="rounded-[20px] border px-4 py-4 text-left transition"
                    style={
                      collaborationMode === "team"
                        ? {
                            borderColor: "var(--app-primary)",
                            backgroundColor: "color-mix(in srgb, var(--app-primary) 10%, transparent)"
                          }
                        : {
                            borderColor: "color-mix(in srgb, var(--app-border) 88%, transparent)",
                            backgroundColor: "var(--app-card)"
                          }
                    }
                    onClick={() => setCollaborationMode("team")}
                  >
                    <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                      Colaborativo
                    </p>
                    <p className="mt-1 text-xs leading-6" style={{ color: "var(--app-muted-foreground)" }}>
                      Permite configurar evaluadores, revisores o editores desde el inicio.
                    </p>
                  </button>
                </div>
              </div>

              <div className="themed-card rounded-[24px] p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                      Equipo del proyecto
                    </p>
                    <p className="mt-1 text-xs leading-6" style={{ color: "var(--app-muted-foreground)" }}>
                      Puedes mantenerlo unipersonal o sumar personas con distintos roles.
                    </p>
                  </div>
                  <Badge tone={collaborationMode === "single" ? "muted" : "primary"}>
                    {collaborationMode === "single" ? "Unipersonal" : `${visibleMembers.length} integrantes`}
                  </Badge>
                </div>

                <div className="mt-4 space-y-3">
                  {visibleMembers.map((member) => {
                    const isOwner = member.id === resolvedOwnerId;
                    return (
                      <div
                        key={member.id}
                        className="themed-muted-surface flex items-center justify-between rounded-[20px] px-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`${member.color} flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white`}>
                            {member.initials || getInitials(member.name, member.email)}
                          </span>
                          <div>
                            <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                              {member.name}
                            </p>
                            <p className="text-xs" style={{ color: "var(--app-muted-foreground)" }}>
                              {member.email} · {member.role}
                            </p>
                          </div>
                        </div>
                        {isOwner ? (
                          <Badge tone="success">Propietario</Badge>
                        ) : (
                          <Button variant="ghost" onClick={() => removeMember(member.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-[20px] border p-4" style={{ borderColor: "var(--app-border)" }}>
                  <div className="grid gap-3 md:grid-cols-[1fr_1fr_180px_auto]">
                    <input
                      className="themed-field rounded-2xl px-4 py-3 text-sm"
                      value={inviteName}
                      onChange={(event) => setInviteName(event.target.value)}
                      placeholder="Nombre opcional"
                      disabled={collaborationMode === "single"}
                    />
                    <input
                      className="themed-field rounded-2xl px-4 py-3 text-sm"
                      value={inviteEmail}
                      onChange={(event) => setInviteEmail(event.target.value)}
                      placeholder="correo@equipo.com"
                      disabled={collaborationMode === "single"}
                    />
                    <select
                      className="themed-select rounded-2xl px-4 py-3 text-sm"
                      value={inviteRole}
                      onChange={(event) => setInviteRole(event.target.value as UserRole)}
                      disabled={collaborationMode === "single"}
                    >
                      {roleOptions.map((role) => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                    <Button variant="secondary" onClick={addInvite} disabled={collaborationMode === "single"}>
                      <MailPlus className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="mt-3 text-xs leading-6" style={{ color: "var(--app-muted-foreground)" }}>
                    {collaborationMode === "single"
                      ? "Si luego quieres invitar personas, cambia este proyecto a modo colaborativo."
                      : "Agrega correos para simular el equipo del proyecto y sus roles."}
                  </p>
                </div>
              </div>

              {error ? (
                <div className="status-warning rounded-[18px] border px-4 py-3 text-sm">{error}</div>
              ) : null}
            </div>
          </div>

          <div
            className="min-h-0 overflow-y-auto border-l px-6 py-6"
            style={{
              borderColor: "var(--app-border)",
              backgroundColor: "color-mix(in srgb, var(--app-card) 72%, var(--app-background))"
            }}
          >
            <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
              Resumen rápido
            </p>
            <div className="mt-4 space-y-3">
              <div className="themed-card rounded-[22px] p-4">
                <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                  Proyecto
                </p>
                <p className="mt-2 text-lg" style={{ color: "var(--app-card-foreground)" }}>
                  {name.trim() || "Sin nombre aún"}
                </p>
              </div>
              <div className="themed-card rounded-[22px] p-4">
                <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                  Modalidad
                </p>
                <p className="mt-2 text-sm" style={{ color: "var(--app-card-foreground)" }}>
                  {collaborationMode === "single" ? "Unipersonal" : "Colaborativa"}
                </p>
                <p className="mt-1 text-xs" style={{ color: "var(--app-muted-foreground)" }}>
                  {visibleMembers.length} integrante(s)
                </p>
              </div>
              <div className="themed-card rounded-[22px] p-4">
                <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                  Objetivo
                </p>
                <p className="mt-2 text-sm leading-7" style={{ color: "var(--app-card-foreground)" }}>
                  {objective.trim() || "Define aquí el objetivo para orientar el modelo de decisión."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={onClose}>
                Cancelar
              </Button>
              <Button onClick={submit} disabled={!canSubmit}>
                {mode === "create" ? "Crear proyecto" : "Guardar cambios"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
