import { ProjectWorkspace } from "@/components/project-dashboard/project-workspace";

export default async function ProjectRoute({
  params
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  return <ProjectWorkspace projectId={projectId} />;
}
