"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, Loader2, FileText, Calendar } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useHistoryRestore } from "@/hooks/useHistoryRestore";

interface ApplicationDetail {
	id: string;
	stage: string;
	resumeUrl: string;
	coverLetter?: string;
	createdAt: string;
	job: {
		id: string;
		title: string;
		description: string;
		requirements: string;
		location: string;
		isRemote: boolean;
		postedBy?: {
			name: string;
		};
	};
	interviews?: Array<{
		id: string;
		scheduledAt: string;
		mode: string;
		meetingLink?: string;
		feedback?: string;
		rating?: number;
	}>;
}

const stageColors: Record<string, { bg: string; text: string; label: string }> = {
	APPLIED: { bg: "bg-blue-100", text: "text-blue-700", label: "Applied" },
	SCREENING: { bg: "bg-yellow-100", text: "text-yellow-700", label: "Screening" },
	INTERVIEW: { bg: "bg-purple-100", text: "text-purple-700", label: "Interview" },
	OFFER: { bg: "bg-green-100", text: "text-green-700", label: "Offer" },
	HIRED: { bg: "bg-emerald-100", text: "text-emerald-700", label: "Hired" },
	REJECTED: { bg: "bg-red-100", text: "text-red-700", label: "Rejected" },
};

export default function ApplicationDetailPage() {
	const params = useParams();
	const router = useRouter();
	const { data: session } = useSession();
	const applicationId = params.id as string;

	const [application, setApplication] = useState<ApplicationDetail | null>(null);
	const [loading, setLoading] = useState(true);

	const fetchApplication = useCallback(async () => {
		try {
			const response = await fetch(`/api/applications/${applicationId}`);
			if (!response.ok) throw new Error("Application not found");
			const contentType = response.headers.get("content-type");
			if (!contentType?.includes("application/json")) {
				throw new Error("Invalid response type");
			}
			const data = await response.json();
			setApplication(data);
		} catch (error) {
			console.error("Failed to fetch application:", error);
			router.push("/candidate/applications");
		} finally {
			setLoading(false);
		}
	}, [applicationId, router]);

	useEffect(() => {
		if (!session) {
			router.push("/login");
			return;
		}

		void Promise.resolve().then(fetchApplication);
	}, [fetchApplication, router, session]);

	useHistoryRestore(() => {
		if (!session) {
			return;
		}

		void Promise.resolve().then(() => {
			setLoading(true);
			return fetchApplication();
		});
	}, [fetchApplication, session?.user?.id]);

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Loader2 className="animate-spin" size={40} />
			</div>
		);
	}

	if (!application) {
		return (
			<div className="text-center py-12">
				<p className="text-slate-500">Application not found</p>
			</div>
		);
	}

	const stageInfo = stageColors[application.stage];
	const applicationDate = new Date(application.createdAt).toLocaleDateString();

	return (
		<div className="min-h-screen bg-linear-to-b from-slate-50 to-white">
			<div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
				<Link href="/candidate/applications">
					<Button variant="outline" size="sm" className="mb-6">
						<ArrowLeft className="mr-2" size={16} />
						Back to Applications
					</Button>
				</Link>

				{/* Header */}
				<div className="mb-8 flex items-start justify-between">
					<div>
						<h1 className="text-3xl font-bold text-slate-900">{application.job.title}</h1>
						<p className="mt-2 text-slate-600">{application.job.postedBy?.name ?? "Unknown employer"}</p>
					</div>
					<Badge className={`${stageInfo.bg} ${stageInfo.text} border-0 text-base`}>
						{stageInfo.label}
					</Badge>
				</div>

				{/* Application Info */}
				<div className="mb-8 grid gap-4 md:grid-cols-3">
					<Card>
						<CardContent className="pt-6">
							<p className="text-sm text-slate-600">Applied On</p>
							<p className="mt-2 text-lg font-semibold text-slate-900">{applicationDate}</p>
						</CardContent>
					</Card>
					<Card>
						<CardContent className="pt-6">
							<p className="text-sm text-slate-600">Location</p>
							<p className="mt-2 text-lg font-semibold text-slate-900">
								{application.job.location}
								{application.job.isRemote && " (Remote)"}
							</p>
						</CardContent>
					</Card>
					<Card>
						<CardContent className="pt-6">
							<p className="text-sm text-slate-600">Current Status</p>
							<p className="mt-2 text-lg font-semibold text-slate-900">{stageInfo.label}</p>
						</CardContent>
					</Card>
				</div>

				{/* Content Tabs */}
				<Tabs defaultValue="job" className="w-full">
					<TabsList>
						<TabsTrigger value="job">Job Details</TabsTrigger>
						<TabsTrigger value="application">Your Application</TabsTrigger>
						<TabsTrigger value="interviews">Interviews</TabsTrigger>
					</TabsList>

					<TabsContent value="job" className="mt-6">
						<div className="space-y-6">
							<Card>
								<CardHeader>
									<CardTitle>Job Description</CardTitle>
								</CardHeader>
								<CardContent>
									<p className="whitespace-pre-wrap text-slate-700">
										{application.job.description}
									</p>
								</CardContent>
							</Card>

							<Card>
								<CardHeader>
									<CardTitle>Requirements</CardTitle>
								</CardHeader>
								<CardContent>
									<p className="whitespace-pre-wrap text-slate-700">
										{application.job.requirements}
									</p>
								</CardContent>
							</Card>
						</div>
					</TabsContent>

					<TabsContent value="application" className="mt-6">
						<div className="space-y-6">
							{/* Resume */}
							<Card>
								<CardHeader>
									<CardTitle>Your Resume</CardTitle>
								</CardHeader>
								<CardContent>
									<a
										href={application.resumeUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700"
									>
										<FileText size={20} />
										Download Resume
									</a>
								</CardContent>
							</Card>

							{/* Cover Letter */}
							{application.coverLetter && (
								<Card>
									<CardHeader>
										<CardTitle>Your Cover Letter</CardTitle>
									</CardHeader>
									<CardContent>
										<p className="whitespace-pre-wrap text-slate-700">
											{application.coverLetter}
										</p>
									</CardContent>
								</Card>
							)}
						</div>
					</TabsContent>

					<TabsContent value="interviews" className="mt-6">
						{application.interviews && application.interviews.length > 0 ? (
							<div className="space-y-4">
								{application.interviews.map((interview) => {
									const interviewDate = new Date(interview.scheduledAt);
									return (
										<Card key={interview.id}>
											<CardContent className="pt-6">
												<div className="flex items-start justify-between">
													<div className="flex-1">
														<h3 className="font-semibold text-slate-900">
															{interview.mode} Interview
														</h3>
														<div className="mt-3 flex flex-wrap gap-4">
															<div className="flex items-center gap-2 text-sm text-slate-600">
																<Calendar size={16} />
																{interviewDate.toLocaleDateString()} at{" "}
																{interviewDate.toLocaleTimeString()}
															</div>
															{interview.meetingLink && (
																<a
																	href={interview.meetingLink}
																	target="_blank"
																	rel="noopener noreferrer"
																	className="text-sm text-blue-600 hover:text-blue-700"
																>
																	Join Meeting
																</a>
															)}
														</div>
														{interview.feedback && (
															<div className="mt-4">
																<p className="font-semibold text-slate-900">Feedback:</p>
																<p className="mt-2 text-slate-700">{interview.feedback}</p>
															</div>
														)}
														{interview.rating && (
															<div className="mt-2">
																<p className="text-sm text-slate-600">
																	Rating: {interview.rating}/5
																</p>
															</div>
														)}
													</div>
												</div>
											</CardContent>
										</Card>
									);
								})}
							</div>
						) : (
							<Card>
								<CardContent className="py-12 text-center">
									<p className="text-slate-500">No interviews scheduled yet</p>
								</CardContent>
							</Card>
						)}
					</TabsContent>
				</Tabs>
			</div>
		</div>
	);
}
