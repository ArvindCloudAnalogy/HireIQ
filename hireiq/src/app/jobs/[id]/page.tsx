"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
	MapPin,
	Briefcase,
	Calendar,
	Users,
	ArrowLeft,
	Banknote,
	Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import Navbar from "@/components/shared/Navbar";
import { useJob } from "@/hooks/useJobs";
import { formatDistanceToNow } from "date-fns";

export default function JobDetailPage() {
	const { id } = useParams();
	const { data: session } = useSession();
	const { job, loading, error } = useJob(id as string);
	const [hasApplied, setHasApplied] = useState(false);

	useEffect(() => {
		if (session?.user?.role !== "CANDIDATE") {
			return;
		}

		const fetchApplicationStatus = async () => {
			try {
				const response = await fetch("/api/applications");
				if (!response.ok) {
					return;
				}

				const applications = await response.json();
				setHasApplied(applications.some((application: { job: { id: string } }) => application.job.id === id));
			} catch (error) {
				console.error("Failed to fetch application status:", error);
			}
		};

		void fetchApplicationStatus();
	}, [id, session?.user?.role]);



	if (loading) {
		return (
			<>
				<Navbar />
				<div className="min-h-screen bg-slate-50 flex items-center justify-center">
					<div className="text-center">
						<Loader2 className="mx-auto h-8 w-8 animate-spin text-slate-400" />
						<p className="mt-4 text-slate-600">Loading job details...</p>
					</div>
				</div>
			</>
		);
	}

	if (error || !job) {
		return (
			<>
				<Navbar />
				<div className="min-h-screen bg-slate-50 px-4 py-12">
					<div className="mx-auto max-w-4xl">
						<Link href="/">
							<Button variant="outline" className="mb-8">
								<ArrowLeft className="mr-2 h-4 w-4" />
								Back
							</Button>
						</Link>
						<Card className="p-12 text-center">
							<p className="text-lg text-red-600">
								{error || "Job not found"}
							</p>
						</Card>
					</div>
				</div>
			</>
		);
	}

	const salaryRange =
		job.salaryMin && job.salaryMax
			? `₹${job.salaryMin.toLocaleString()} - ₹${job.salaryMax.toLocaleString()}`
			: job.salaryMin
				? `₹${job.salaryMin.toLocaleString()}+`
				: job.salaryMax
					? `Up to ₹${job.salaryMax.toLocaleString()}`
					: null;

	const deadline = job.applicationDeadline
		? new Date(job.applicationDeadline)
		: null;

	const isDeadlinePassed = deadline && deadline < new Date();
	const buttonLabel =
		session?.user?.role !== "CANDIDATE"
			? "Sign in as Candidate to Apply"
			: hasApplied
				? "Applied"
				: isDeadlinePassed
					? "Application Closed"
					: "Apply Now";

	const applicantCount = job._count?.applications || 0;

	return (
		<>
			<Navbar />
			<div className="min-h-screen bg-slate-50 px-4 py-12">
				<div className="mx-auto max-w-4xl">
					<Link href="/candidate">
						<Button variant="outline" className="mb-8">
							<ArrowLeft className="mr-2 h-4 w-4" />
							Back to Jobs
						</Button>
					</Link>

					<Card>
						<CardContent className="p-8">
							{/* Header */}
							<div className="mb-8">
								<div className="flex items-start justify-between gap-4 mb-4">
									<div>
										<h1 className="text-4xl font-bold text-slate-900 mb-2">
											{job.title}
										</h1>
										<p className="text-lg text-slate-600">
											Posted by {job.postedBy.name}
										</p>
									</div>
								</div>

								{/* Meta Information */}
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
									<div className="flex items-center gap-2 text-slate-600">
										<MapPin className="h-5 w-5 text-slate-400" />
										<span>
											{job.isRemote ? "Remote" : job.location || "Location TBA"}
											{job.isRemote && job.location && ` • ${job.location}`}
										</span>
									</div>

									{salaryRange && (
										<div className="flex items-center gap-2 text-slate-600">
											<Banknote className="h-5 w-5 text-slate-400" />
											<span>{salaryRange}</span>
										</div>
									)}

									<div className="flex items-center gap-2 text-slate-600">
										<Briefcase className="h-5 w-5 text-slate-400" />
										<span>
											{applicantCount} applicant{applicantCount !== 1 ? "s" : ""}
										</span>
									</div>

									{deadline && (
										<div className="flex items-center gap-2">
											<Calendar className="h-5 w-5 text-slate-400" />
											<span
												className={
													isDeadlinePassed
														? "text-red-600"
														: "text-slate-600"
												}
											>
												{isDeadlinePassed
													? "Deadline passed"
													: `Deadline: ${formatDistanceToNow(deadline, { addSuffix: true })}`}
											</span>
										</div>
									)}
								</div>
							</div>

							<Separator className="mb-8" />

							{/* Skills */}
							<div className="mb-8">
								<h2 className="text-xl font-bold text-slate-900 mb-4">
									Required Skills
								</h2>
								<div className="flex flex-wrap gap-2">
									{job.skills.map((skill) => (
										<Badge key={skill} variant="secondary">
											{skill}
										</Badge>
									))}
								</div>
							</div>

							<Separator className="mb-8" />

							{/* Description */}
							<div className="mb-8">
								<h2 className="text-xl font-bold text-slate-900 mb-4">
									Job Description
								</h2>
								<div className="prose prose-sm max-w-none text-slate-600 whitespace-pre-wrap">
									{job.description}
								</div>
							</div>

							<Separator className="mb-8" />

							{/* Requirements */}
							<div className="mb-8">
								<h2 className="text-xl font-bold text-slate-900 mb-4">
									Requirements
								</h2>
								<div className="prose prose-sm max-w-none text-slate-600 whitespace-pre-wrap">
									{job.requirements}
								</div>
							</div>

							<Separator className="mb-8" />

							{/* Footer */}
							<div className="flex items-center justify-between">
								<p className="text-sm text-slate-500">
									Posted {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
								</p>

								{session?.user ? (
									session.user.role === "CANDIDATE" && !hasApplied && !isDeadlinePassed ? (
										<Link href={`/candidate/apply/${job.id}`}>
											<Button
												size="lg"
												disabled={isDeadlinePassed || session.user.role !== "CANDIDATE" || hasApplied}
											>
												{buttonLabel}
											</Button>
										</Link>
									) : (
										<Button size="lg" disabled>
											{buttonLabel}
										</Button>
									)
								) : (
									<Link href="/login">
										<Button size="lg">
											Sign In to Apply
										</Button>
									</Link>
								)}
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</>
	);
}
