import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function InterviewerInterviewsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "INTERVIEWER") {
    redirect("/login");
  }

  const interviews = await prisma.interview.findMany({
    where: { interviewerId: session.user.id },
    include: {
      application: { include: { candidate: { select: { id: true, name: true, email: true } }, job: { select: { id: true, title: true } } } },
    },
    orderBy: { scheduledAt: "asc" },
  });

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your Scheduled Interviews</h1>
        <Link href="/interviewer/feedback" className="text-sm text-slate-600 underline">
          Submit Feedback
        </Link>
      </div>

      {interviews.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No scheduled interviews</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-500">You have no interviews scheduled right now.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {interviews.map((iv) => (
            <Card key={iv.id}>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{iv.application.candidate.name}</p>
                    <p className="text-sm text-slate-600">{iv.application.job?.title ?? "(no job)"}</p>
                    <p className="text-sm text-slate-500">{new Date(iv.scheduledAt).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {iv.meetingLink ? (
                      <a href={iv.meetingLink} target="_blank" rel="noreferrer" className="text-blue-600 underline text-sm">
                        Join Meeting
                      </a>
                    ) : (
                      <span className="text-sm text-slate-500">{iv.mode}</span>
                    )}
                    <Link href={`/interviewer/feedback/${iv.id}`} className="text-sm text-emerald-700 underline">
                      Leave Feedback
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
