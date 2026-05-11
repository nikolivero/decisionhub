"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { formatDate } from "@/lib/utils/format";
import { useProjectStore } from "@/store/project-store";
import type { DecisionProject } from "@/types/project";

export function CommentsPanel({ project }: { project: DecisionProject }) {
  const [message, setMessage] = useState("");
  const addComment = useProjectStore((state) => state.addComment);

  return (
    <Panel className="p-6">
      <div
        className="flex items-end justify-between border-b pb-4"
        style={{ borderColor: "color-mix(in srgb, var(--app-border) 85%, transparent)" }}
      >
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--app-muted-foreground)" }}>
            Comentarios
          </p>
          <h3 className="mt-2 text-2xl" style={{ color: "var(--app-card-foreground)" }}>
            Conversación metodológica
          </h3>
        </div>
      </div>
      <textarea
        className="themed-textarea mt-5 min-h-24 rounded-[24px] px-4 py-4 text-sm"
        placeholder="Agregar comentario de revisión o trazabilidad..."
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      <Button
        className="mt-3"
        onClick={() => {
          if (!message.trim()) {
            return;
          }
          addComment(project.id, "Colaboración", message.trim());
          setMessage("");
        }}
      >
        Publicar comentario
      </Button>
      <div className="mt-6 space-y-3">
        {project.comments.map((comment) => {
          const author = project.team.find((member) => member.id === comment.authorId);
          return (
            <div key={comment.id} className="themed-muted-surface rounded-[24px] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`${author?.color ?? ""} flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white`}
                    style={!author ? { backgroundColor: "var(--app-primary)" } : undefined}
                  >
                    {author?.initials ?? "?"}
                  </span>
                  <div>
                    <p className="text-sm" style={{ color: "var(--app-card-foreground)" }}>
                      {author?.name ?? "Usuario"}
                    </p>
                    <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--app-muted-foreground)" }}>
                      {comment.section}
                    </p>
                  </div>
                </div>
                <p className="text-xs" style={{ color: "var(--app-muted-foreground)" }}>
                  {formatDate(comment.createdAt)}
                </p>
              </div>
              <p className="mt-3 text-sm leading-7" style={{ color: "var(--app-muted-foreground)" }}>
                {comment.message}
              </p>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
