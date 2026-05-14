import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, MessageSquareText } from "lucide-react";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function InterviewerFeedbackIndexPage() {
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
			application: {
				include: {
					candidate: { select: { id: true, name: true, email: true } },
					job: { select: { id: true, title: true } },
				},
			},
		},
		orderBy: { scheduledAt: "desc" },
	});

	return (
		<div className="p-6">
			<div className="mb-6">
				<h1 className="text-2xl font-semibold text-slate-900">Submit Feedback</h1>
				<p className="mt-1 text-sm text-slate-600">Choose an interview to add or update feedback.</p>
			</div>

			{interviews.length === 0 ? (
				<Card>
					<CardHeader>
						<CardTitle>No interviews available</CardTitle>
						<CardDescription>You will be able to submit feedback after an interview is scheduled.</CardDescription>
					</CardHeader>
					<CardContent>
						<Button asChild variant="outline">
							<Link href="/interviewer">Back to Dashboard</Link>
						</Button>
					</CardContent>
				</Card>
			) : (
				<div className="space-y-4">
					{interviews.map((interview) => {
						const hasFeedback = Boolean(interview.feedback || interview.completedAt);

						return (
							<Card key={interview.id}>
								<CardContent>
									<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
										<div>
											<div className="flex items-center gap-2">
												<p className="font-medium text-slate-900">{interview.application.candidate.name}</p>
												{hasFeedback && (
													<span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
														<CheckCircle2 className="size-3" />
														Submitted
													</span>
												)}
											</div>
											<p className="text-sm text-slate-600">{interview.application.job?.title ?? "(no job)"}</p>
											<p className="text-sm text-slate-500">{new Date(interview.scheduledAt).toLocaleString()}</p>
										</div>
										<Button asChild variant={hasFeedback ? "outline" : "default"}>
											<Link href={`/interviewer/feedback/${interview.id}`}>
												<MessageSquareText className="size-4" />
												{hasFeedback ? "Edit Feedback" : "Leave Feedback"}
											</Link>
										</Button>
									</div>
								</CardContent>
							</Card>
						);
					})}
				</div>
			)}
		</div>
	);
}
