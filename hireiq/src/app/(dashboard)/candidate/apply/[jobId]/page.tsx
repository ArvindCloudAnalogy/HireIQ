"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

import { ResumeUploader } from "@/components/applications/ResumeUploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useHistoryRestore } from "@/hooks/useHistoryRestore";

interface JobDetails {
	id: string;
	title: string;
	description: string;
	requirements: string;
	skills: string[];
	location: string;
	isRemote: boolean;
	postedBy: {
		name: string;
	};
}

interface ParsedResumeData {
	skills?: string[];
	score?: number | null;
}

export default function ApplyPage() {
	const params = useParams();
	const router = useRouter();
	const { data: session } = useSession();
	const jobId = params.jobId as string;

	const [job, setJob] = useState<JobDetails | null>(null);
	const [hasApplied, setHasApplied] = useState(false);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [resumeFile, setResumeFile] = useState<File | null>(null);
	const [parsing, setParsing] = useState(false);
	const [parsedData, setParsedData] = useState<ParsedResumeData | null>(null);
	const [coverLetter, setCoverLetter] = useState("");

	const handleResumeChange = (file: File | null) => {
		setResumeFile(file);
		setParsedData(null);
	};

	const fetchJobDetails = useCallback(async () => {
		try {
			const response = await fetch(`/api/jobs/${jobId}`);
			if (!response.ok) {
				throw new Error("Job not found");
			}
			const contentType = response.headers.get("content-type");
			if (!contentType?.includes("application/json")) {
				throw new Error("Invalid response type");
			}
			const data = await response.json();
			setJob(data);
		} catch (error) {
			console.error("Failed to fetch job details:", error);
			toast.error("Failed to load job details");
			router.push("/candidate");
		} finally {
			setLoading(false);
		}
	}, [jobId, router]);

	const fetchApplicationStatus = useCallback(async () => {
		try {
			const response = await fetch("/api/applications");
			if (!response.ok) {
				return;
			}

			const applications = await response.json();
			setHasApplied(applications.some((application: { job: { id: string } }) => application.job.id === jobId));
		} catch (error) {
			console.error("Failed to fetch application status:", error);
		}
	}, [jobId]);

	useEffect(() => {
		if (!session) {
			router.push("/login");
			return;
		}

		queueMicrotask(() => {
			void fetchJobDetails();
			void fetchApplicationStatus();
		});
	}, [fetchApplicationStatus, fetchJobDetails, router, session]);

	useHistoryRestore(() => {
		if (!session) {
			return;
		}

		setLoading(true);
		fetchJobDetails();
		fetchApplicationStatus();
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!resumeFile) {
			toast.error("Please upload a resume first");
			return;
		}
		const selectedResumeFile = resumeFile;

		setSubmitting(true);

		try {
			const uploadData = new FormData();
			uploadData.append("file", selectedResumeFile);
			uploadData.append("purpose", "resume");

			const uploadResponse = await fetch("/api/upload", {
				method: "POST",
				body: uploadData,
			});

			const uploadPayload = await uploadResponse.json();

			if (!uploadResponse.ok) {
				throw new Error(uploadPayload.error || uploadPayload.message || "Failed to upload resume");
			}

			if (!uploadPayload.url) {
				throw new Error("Resume upload did not return a URL");
			}

			const response = await fetch("/api/applications", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					jobId,
					coverLetter,
					resumeUrl: uploadPayload.url,
				}),
			});

			if (!response.ok) {
				const error = await response.json();
				if (response.status === 409) {
					setHasApplied(true);
				}
				throw new Error(error.error || error.message || "Failed to submit application");
			}

			const createdApplication = await response.json();

			setHasApplied(true);
			toast.success("Application submitted successfully!");

			// Trigger AI parsing in background (don't block submission)
			void (async () => {
				try {
					setParsing(true);
					toast.info("Analyzing resume with AI...");
					const parseData = new FormData();
					parseData.append("file", selectedResumeFile);
					parseData.append("resumeUrl", uploadPayload.url);
					parseData.append("jobId", jobId);
					if (createdApplication?.id) {
						parseData.append("applicationId", createdApplication.id);
					}

					const parseResp = await fetch("/api/ai/parse-resume", {
						method: "POST",
						body: parseData,
					});
					if (parseResp.ok) {
						const parsed = await parseResp.json();
						setParsedData(parsed.parsed ?? null);
						toast.success("AI analysis complete");
					} else {
						console.warn("AI parse failed", await parseResp.text());
					}
				} catch (err) {
					console.error("AI parse error", err);
				} finally {
					setParsing(false);
				}
			})();
			router.push("/candidate");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Failed to submit application");
		} finally {
			setSubmitting(false);
		}
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Loader2 className="animate-spin" size={40} />
			</div>
		);
	}

	if (!job) {
		return (
			<div className="text-center py-12">
				<p className="text-slate-500">Job not found</p>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-linear-to-b from-slate-50 to-white">
			<div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
				<Link href="/candidate">
					<Button variant="outline" size="sm" className="mb-6">
						<ArrowLeft className="mr-2" size={16} />
						Back
					</Button>
				</Link>

				<div className="grid gap-8 md:grid-cols-3">
					{/* Job Details */}
					<div className="md:col-span-1">
						<Card className="sticky top-8">
							<CardHeader>
								<CardTitle className="text-lg">{job.title}</CardTitle>
								<CardDescription>{job.postedBy.name}</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div>
									<p className="text-sm font-semibold text-slate-700">Location</p>
									<p className="text-sm text-slate-600">
										{job.location} {job.isRemote && "(Remote)"}
									</p>
								</div>
								<div>
									<p className="text-sm font-semibold text-slate-700">Required Skills</p>
									<div className="mt-2 flex flex-wrap gap-1">
										{job.skills.map((skill) => (
											<span
												key={skill}
												className="inline-block rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700"
											>
												{skill}
											</span>
										))}
									</div>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Application Form */}
					<div className="md:col-span-2">
						<Card>
							<CardHeader>
								<CardTitle>Apply Now</CardTitle>
								<CardDescription>Submit your application for this position</CardDescription>
							</CardHeader>
							<CardContent>
								<form onSubmit={handleSubmit} className="space-y-6">
									{/* Resume Upload */}
									<ResumeUploader
										value={resumeFile}
										onChange={handleResumeChange}
										disabled={submitting || parsing || hasApplied}
										parsing={parsing}
										parsedData={parsedData}
									/>

									{/* Cover Letter */}
									<div>
										<Label htmlFor="coverLetter" className="mb-2 block">
											Cover Letter (Optional)
										</Label>
										<Textarea
											id="coverLetter"
											placeholder="Tell us why you're interested in this position..."
											value={coverLetter}
											onChange={(e) => setCoverLetter(e.target.value)}
											className="min-h-32 resize-none"
										/>
										<p className="mt-1 text-xs text-slate-500">
											{coverLetter.length}/2000 characters
										</p>
									</div>

									{/* Job Description Preview */}
									<div>
										<Label className="mb-2 block">Job Description</Label>
										<div className="rounded-lg bg-slate-50 p-4">
											<p className="whitespace-pre-wrap text-sm text-slate-700">
												{job.description}
											</p>
										</div>
									</div>

									{/* Requirements Preview */}
									<div>
										<Label className="mb-2 block">Requirements</Label>
										<div className="rounded-lg bg-slate-50 p-4">
											<p className="whitespace-pre-wrap text-sm text-slate-700">
												{job.requirements}
											</p>
										</div>
									</div>

									<div className="flex gap-3">
										<Button type="submit" disabled={submitting || hasApplied || !resumeFile} className="flex-1">
											{submitting ? (
												<>
													<Loader2 className="mr-2 animate-spin" size={16} />
													Submitting...
												</>
											) : hasApplied ? (
												"Applied"
											) : (
												"Submit Application"
											)}
										</Button>
										<Link href="/candidate" className="flex-1">
											<Button type="button" variant="outline" className="w-full">
												Cancel
											</Button>
										</Link>
									</div>
								</form>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
}
