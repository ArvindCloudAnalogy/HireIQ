import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import KanbanBoard from "@/components/pipeline/KanbanBoard";
import { authOptions } from "@/lib/auth";

const roleRoutes: Record<string, string> = {
  CANDIDATE: "/candidate",
  HR_MANAGER: "/hr/pipeline",
  INTERVIEWER: "/interviewer",
};

export default async function PipelinePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "HR_MANAGER") {
    redirect(roleRoutes[session.user.role] || "/login");
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-6 sm:px-6 lg:px-8">
      <KanbanBoard />
    </div>
  );
}