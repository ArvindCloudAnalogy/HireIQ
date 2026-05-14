import FeedbackForm from "@/components/interviews/FeedbackForm";
import RoleGuard from "@/components/shared/RoleGuard";

export default async function InterviewerFeedbackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <RoleGuard allowedRoles={["INTERVIEWER"]}>
      <div className="p-6">
        <h1 className="text-2xl font-semibold mb-4">Submit Interview Feedback</h1>
        <FeedbackForm interviewId={id} />
      </div>
    </RoleGuard>
  );
}
