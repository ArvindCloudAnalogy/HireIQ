"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowLeft, Upload, Loader2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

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

export default function ApplyPage() {
	const params = useParams();
	const router = useRouter();
	const { data: session } = useSession();
	const jobId = params.jobId as string;

	const [job, setJob] = useState<JobDetails | null>(null);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [resumeFile, setResumeFile] = useState<File | null>(null);
	const [coverLetter, setCoverLetter] = useState("");

	useEffect(() => {
		if (!session) {
			router.push("/login");
			return;
		}

		fetchJobDetails();
	}, [jobId, session]);

	const fetchJobDetails = async () => {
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
	};

	const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			if (file.size > 10 * 1024 * 1024) {
				toast.error("Resume file must be less than 10MB");
				return;
			}
			if (!["application/pdf", "application/msword"].includes(file.type)) {
				toast.error("Resume must be a PDF or Word document");
				return;
			}
			setResumeFile(file);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!resumeFile) {
			toast.error("Please upload a resume");
			return;
		}

		setSubmitting(true);

		try {
			const formData = new FormData();
			formData.append("jobId", jobId);
			formData.append("resume", resumeFile);
			formData.append("coverLetter", coverLetter);

			const response = await fetch("/api/applications", {
				method: "POST",
				body: formData,
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.message || "Failed to submit application");
			}

			toast.success("Application submitted successfully!");
			router.push("/candidate/applications");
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
		<div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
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
									<div>
										<Label htmlFor="resume" className="mb-2 block">
											Resume/CV *
										</Label>
										<div className="rounded-lg border-2 border-dashed border-slate-300 p-6">
											<input
												type="file"
												id="resume"
												accept=".pdf,.doc,.docx"
												onChange={handleResumeChange}
												className="hidden"
											/>
											<label
												htmlFor="resume"
												className="flex cursor-pointer flex-col items-center justify-center"
											>
												<Upload className="mb-2 text-slate-400" size={32} />
												<p className="text-sm font-medium text-slate-900">
													{resumeFile?.name || "Click to upload or drag and drop"}
												</p>
												<p className="text-xs text-slate-500">PDF or Word document up to 10MB</p>
											</label>
										</div>
									</div>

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
										<Button
											type="submit"
											disabled={submitting || !resumeFile}
											className="flex-1"
										>
											{submitting ? (
												<>
													<Loader2 className="mr-2 animate-spin" size={16} />
													Submitting...
												</>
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