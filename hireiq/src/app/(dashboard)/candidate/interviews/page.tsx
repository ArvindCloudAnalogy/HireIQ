"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, MapPin, Video, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useHistoryRestore } from "@/hooks/useHistoryRestore";

interface Interview {
	id: string;
	scheduledAt: string;
	mode: "ONLINE" | "ONSITE" | "PHONE";
	meetingLink?: string;
	notes?: string;
	completedAt?: string;
	application: {
		job: {
			title: string;
		};
	};
}

export default function InterviewsPage() {
	const { data: session } = useSession();
	const router = useRouter();

	const [interviews, setInterviews] = useState<Interview[]>([]);
	const [upcomingInterviews, setUpcomingInterviews] = useState<Interview[]>([]);
	const [completedInterviews, setCompletedInterviews] = useState<Interview[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!session) {
			router.push("/login");
			return;
		}

		fetchInterviews();
	}, [session]);

	useEffect(() => {
		const now = new Date();
		const upcoming = interviews.filter((i) => new Date(i.scheduledAt) > now);
		const completed = interviews.filter((i) => i.completedAt || new Date(i.scheduledAt) <= now);

		setUpcomingInterviews(upcoming.sort((a, b) => 
			new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
		));
		setCompletedInterviews(completed.sort((a, b) => 
			new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime()
		));
	}, [interviews]);

	useHistoryRestore(() => {
		setLoading(true);
		fetchInterviews();
	}, [interviews.length]);

	const fetchInterviews = async () => {
		try {
			const response = await fetch("/api/interviews");
			if (!response.ok) {
				console.error("Failed to fetch interviews:", response.status);
				setLoading(false);
				return;
			}
			const contentType = response.headers.get("content-type");
			if (!contentType?.includes("application/json")) {
				console.error("Invalid response type:", contentType);
				setLoading(false);
				return;
			}
			const data = await response.json();
			setInterviews(data);
		} catch (error) {
			console.error("Failed to fetch interviews:", error);
		} finally {
			setLoading(false);
		}
	};

	const getModeIcon = (mode: string) => {
		switch (mode) {
			case "ONLINE":
				return <Video size={20} />;
			case "PHONE":
				return <Clock size={20} />;
			default:
				return <MapPin size={20} />;
		}
	};

	const getModeLabel = (mode: string) => {
		switch (mode) {
			case "ONLINE":
				return "Video Call";
			case "PHONE":
				return "Phone Call";
			default:
				return "On-site";
		}
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Loader2 className="animate-spin" size={40} />
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-linear-to-b from-slate-50 to-white">
			<div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
				{/* Header */}
				<div className="mb-8">
					<h1 className="text-3xl font-bold text-slate-900">Interviews</h1>
					<p className="mt-2 text-slate-600">View and manage your scheduled interviews</p>
				</div>

				{/* Upcoming Interviews */}
				<div className="mb-12">
					<h2 className="mb-4 text-xl font-semibold text-slate-900">Upcoming Interviews</h2>
					{upcomingInterviews.length === 0 ? (
						<Card>
							<CardContent className="py-12 text-center">
								<Calendar className="mx-auto mb-4 text-slate-300" size={48} />
								<p className="text-slate-500">No upcoming interviews scheduled</p>
							</CardContent>
						</Card>
					) : (
						<div className="space-y-4">
							{upcomingInterviews.map((interview) => {
								const interviewDate = new Date(interview.scheduledAt);
								const isToday = interviewDate.toDateString() === new Date().toDateString();
								const isSoon = 
									interviewDate.getTime() - new Date().getTime() < 24 * 60 * 60 * 1000;

								return (
									<Card key={interview.id} className="hover:shadow-md transition-shadow">
										<CardContent className="pt-6">
											<div className="flex items-start justify-between">
												<div className="flex-1">
													<div className="flex items-center gap-3">
														<div className="rounded-lg bg-purple-50 p-3">
															{getModeIcon(interview.mode)}
														</div>
														<div>
															<h3 className="text-lg font-semibold text-slate-900">
																{interview.application.job.title}
															</h3>
															<p className="text-sm text-slate-600">
																{getModeLabel(interview.mode)}
															</p>
														</div>
													</div>
													<div className="mt-4 flex flex-wrap gap-4">
														<div className="flex items-center gap-2 text-slate-600">
															<Calendar size={16} />
															<span className="text-sm">
																{interviewDate.toLocaleDateString("en-US", {
																	weekday: "long",
																	month: "short",
																	day: "numeric",
																})}
															</span>
														</div>
														<div className="flex items-center gap-2 text-slate-600">
															<Clock size={16} />
															<span className="text-sm">
																{interviewDate.toLocaleTimeString("en-US", {
																	hour: "2-digit",
																	minute: "2-digit",
																})}
															</span>
														</div>
													</div>
												</div>
												<div className="flex flex-col items-end gap-2">
													{isToday && <Badge className="bg-red-100 text-red-700 border-0">Today</Badge>}
													{isSoon && !isToday && (
														<Badge className="bg-yellow-100 text-yellow-700 border-0">Soon</Badge>
													)}
													{interview.meetingLink && (
														<a href={interview.meetingLink} target="_blank" rel="noopener noreferrer">
															<Button size="sm">Join Interview</Button>
														</a>
													)}
												</div>
											</div>
										</CardContent>
									</Card>
								);
							})}
						</div>
					)}
				</div>

				{/* Completed Interviews */}
				{completedInterviews.length > 0 && (
					<div>
						<h2 className="mb-4 text-xl font-semibold text-slate-900">Past Interviews</h2>
						<div className="space-y-4">
							{completedInterviews.map((interview) => {
								const interviewDate = new Date(interview.scheduledAt);
								return (
									<Card key={interview.id} className="opacity-75">
										<CardContent className="pt-6">
											<div className="flex items-start justify-between">
												<div className="flex-1">
													<div className="flex items-center gap-3">
														<div className="rounded-lg bg-slate-100 p-3 opacity-60">
															{getModeIcon(interview.mode)}
														</div>
														<div>
															<h3 className="text-lg font-semibold text-slate-900">
																{interview.application.job.title}
															</h3>
															<p className="text-sm text-slate-600">
																{getModeLabel(interview.mode)}
															</p>
														</div>
													</div>
													<div className="mt-4 flex flex-wrap gap-4">
														<div className="flex items-center gap-2 text-slate-600">
															<Calendar size={16} />
															<span className="text-sm">
																{interviewDate.toLocaleDateString("en-US", {
																	weekday: "short",
																	month: "short",
																	day: "numeric",
																})}
															</span>
														</div>
													</div>
												</div>
												<Badge variant="outline" className="border-slate-300 text-slate-700">
													Completed
												</Badge>
											</div>
										</CardContent>
									</Card>
								);
							})}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
