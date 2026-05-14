"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Calendar, FileText, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import RoleGuard from "@/components/shared/RoleGuard";
import { useHistory } from "@/hooks/useHistory";
import { useHistoryRestore } from "@/hooks/useHistoryRestore";

type Interview = {
	id: string;
	scheduledAt: string;
	mode: "ONLINE" | "ONSITE" | "PHONE";
	meetingLink: string | null;
	feedback: string | null;
	rating: number | null;
	recommendation: boolean | null;
	completedAt: string | null;
	application: {
		candidate: {
			id: string;
			name: string;
			email: string;
		};
		job: {
			id: string;
			title: string;
		} | null;
	};
};

export default function InterviewerDashboard() {
	const { data: session } = useSession();
	const history = useHistory();
	const [interviews, setInterviews] = useState<Interview[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [currentTime, setCurrentTime] = useState<number | null>(null);

	useHistoryRestore(() => {
		history.refresh();
	});

	useEffect(() => {
		let isMounted = true;

		async function loadInterviews() {
			try {
				setIsLoading(true);
				setError(null);

				const response = await fetch("/api/interviews", { cache: "no-store" });
				const payload = await response.json();

				if (!response.ok) {
					throw new Error(payload?.error ?? "Failed to load interviews");
				}

				if (isMounted) {
					setInterviews(Array.isArray(payload.data) ? payload.data : []);
					setCurrentTime(Date.now());
				}
			} catch (loadError) {
				if (isMounted) {
					setError(loadError instanceof Error ? loadError.message : "Failed to load interviews");
					setCurrentTime(Date.now());
				}
			} finally {
				if (isMounted) {
					setIsLoading(false);
				}
			}
		}

		loadInterviews();

		return () => {
			isMounted = false;
		};
	}, []);

	const { upcomingInterviews, feedbackSubmitted, candidatesInterviewed } = useMemo(() => {
		const now = currentTime ?? 0;
		const upcoming = interviews.filter((interview) => {
			return new Date(interview.scheduledAt).getTime() >= now && !interview.completedAt;
		});

		const submitted = interviews.filter((interview) => {
			return Boolean(interview.feedback || interview.rating || interview.completedAt);
		});

		const interviewedCandidates = new Set(
			interviews
				.filter((interview) => {
					const scheduledTime = new Date(interview.scheduledAt).getTime();
					return Boolean(interview.completedAt || interview.feedback || scheduledTime <= now);
				})
				.map((interview) => interview.application.candidate.id)
		);

		return {
			upcomingInterviews: upcoming,
			feedbackSubmitted: submitted.length,
			candidatesInterviewed: interviewedCandidates.size,
		};
	}, [currentTime, interviews]);

	const nextInterviews = useMemo(() => {
		return upcomingInterviews
			.toSorted((first, second) => {
				return new Date(first.scheduledAt).getTime() - new Date(second.scheduledAt).getTime();
			})
			.slice(0, 5);
	}, [upcomingInterviews]);

	const formatScheduledAt = (value: string) => {
		return new Intl.DateTimeFormat(undefined, {
			dateStyle: "medium",
			timeStyle: "short",
		}).format(new Date(value));
	};

	return (
		<RoleGuard allowedRoles={["INTERVIEWER"]}>
			<div className="space-y-8 p-6 md:p-10">
				<div>
					<h1 className="text-3xl font-bold text-slate-900">
						Welcome back, {session?.user?.name ?? "Interviewer"}
					</h1>
					<p className="mt-2 text-slate-600">
						Review scheduled interviews and provide feedback on candidates
					</p>
				</div>

				<div className="grid gap-4 md:grid-cols-3">
					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">Upcoming Interviews</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">
										{isLoading ? "..." : upcomingInterviews.length}
									</p>
								</div>
								<Calendar className="size-12 text-blue-500 opacity-20" />
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">Feedback Submitted</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">
										{isLoading ? "..." : feedbackSubmitted}
									</p>
								</div>
								<FileText className="size-12 text-green-500 opacity-20" />
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">Candidates Interviewed</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">
										{isLoading ? "..." : candidatesInterviewed}
									</p>
								</div>
								<TrendingUp className="size-12 text-purple-500 opacity-20" />
							</div>
						</CardContent>
					</Card>
				</div>

				<div className="grid gap-6 md:grid-cols-2">
					<Card>
						<CardHeader>
							<CardTitle>View Scheduled Interviews</CardTitle>
							<CardDescription>See your upcoming interview schedule</CardDescription>
						</CardHeader>
						<CardContent>
							<Button className="w-full" onClick={() => history.push("/interviewer/interviews")}>
								View Interviews
							</Button>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Submit Feedback</CardTitle>
							<CardDescription>Provide feedback on completed interviews</CardDescription>
						</CardHeader>
						<CardContent>
							<Button variant="outline" className="w-full" onClick={() => history.push("/interviewer/feedback")}>
								Submit Feedback
							</Button>
						</CardContent>
					</Card>
				</div>

				<Card>
					<CardHeader>
						<CardTitle>Your Schedule</CardTitle>
						<CardDescription>Upcoming interviews and activities</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{isLoading ? (
								<div className="border-l-2 border-slate-200 py-2 pl-4">
									<p className="font-medium text-slate-900">Loading interviews...</p>
									<p className="text-sm text-slate-500">Fetching your latest schedule</p>
								</div>
							) : error ? (
								<div className="border-l-2 border-red-200 py-2 pl-4">
									<p className="font-medium text-slate-900">Could not load schedule</p>
									<p className="text-sm text-red-600">{error}</p>
								</div>
							) : nextInterviews.length === 0 ? (
								<div className="border-l-2 border-slate-200 py-2 pl-4">
									<p className="font-medium text-slate-900">No scheduled interviews</p>
									<p className="text-sm text-slate-500">You&apos;ll be notified when interviews are scheduled</p>
								</div>
							) : (
								nextInterviews.map((interview) => (
									<div
										key={interview.id}
										className="flex flex-col gap-3 border-l-2 border-blue-200 py-2 pl-4 sm:flex-row sm:items-center sm:justify-between"
									>
										<div>
											<p className="font-medium text-slate-900">{interview.application.candidate.name}</p>
											<p className="text-sm text-slate-600">{interview.application.job?.title ?? "(no job)"}</p>
											<p className="text-sm text-slate-500">{formatScheduledAt(interview.scheduledAt)}</p>
										</div>
										<Button
											variant="outline"
											size="sm"
											onClick={() => history.push(`/interviewer/feedback/${interview.id}`)}
										>
											Leave Feedback
										</Button>
									</div>
								))
							)}
						</div>
					</CardContent>
				</Card>
			</div>
		</RoleGuard>
	);
}
