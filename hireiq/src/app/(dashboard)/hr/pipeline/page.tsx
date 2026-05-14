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
    <div className="min-h-full bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.10),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(168,85,247,0.08),_transparent_24%),linear-gradient(to_bottom,_#f8fafc,_#eef2ff_55%,_#f8fafc)] px-2 py-3 sm:px-3 lg:px-4">
      <div className="mx-auto max-w-[1800px] rounded-[2rem] border border-slate-200/80 bg-white/85 p-3 shadow-[0_30px_90px_-46px_rgba(15,23,42,0.35)] backdrop-blur sm:p-4 lg:p-5">
        <KanbanBoard />
      </div>
    </div>
  );
}