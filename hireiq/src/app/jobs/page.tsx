"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Briefcase, MapPin, DollarSign, Star, Loader } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/shared/Navbar";

interface Job {
	id: string;
	title: string;
	description: string;
	location?: string;
	isRemote: boolean;
	skills: string[];
	salaryMin?: number;
	salaryMax?: number;
	postedBy: {
		name: string;
	};
}

export default function AllJobsPage() {
	const { data: session } = useSession();
	const router = useRouter();
	const [jobs, setJobs] = useState<Job[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchJobs = async () => {
			try {
				setLoading(true);
				const response = await fetch("/api/jobs");
				if (!response.ok) {
					throw new Error("Failed to fetch jobs");
				}
				const responseData = await response.json();
				setJobs(responseData.data || []);
				setError(null);
			} catch (err) {
				setError(err instanceof Error ? err.message : "An error occurred");
				setJobs([]);
			} finally {
				setLoading(false);
			}
		};

		fetchJobs();
	}, []);

	const formatSalary = (min?: number | null, max?: number | null) => {
		if (!min && !max) return "Competitive";
		if (min && max) return `$${(min / 1000).toFixed(0)}k - $${(max / 1000).toFixed(0)}k`;
		if (min) return `$${(min / 1000).toFixed(0)}k+`;
		if (max) return `Up to $${(max / 1000).toFixed(0)}k`;
		return "Competitive";
	};

	const handleApplyClick = (jobId: string) => {
		if (!session?.user) {
			// Redirect to login if not authenticated
			router.push(`/login?callbackUrl=/jobs/${jobId}`);
		} else {
			// Redirect to job details page
			router.push(`/jobs/${jobId}`);
		}
	};

	return (
		<div className="min-h-screen bg-white">
			<Navbar />

			<main>
				<div className="space-y-6 p-6 md:p-10">
					{/* Header */}
					<div>
						<h1 className="text-3xl font-bold text-slate-900">Browse Jobs</h1>
						<p className="mt-2 text-slate-600">
							Explore {jobs.length} available job opportunities
						</p>
					</div>

					{/* Jobs Grid */}
					<div className="space-y-4">
						{loading ? (
							<Card>
								<CardContent className="py-12 text-center">
									<Loader className="mx-auto mb-4 size-12 text-blue-500 animate-spin" />
									<p className="text-slate-600">Loading jobs...</p>
								</CardContent>
							</Card>
						) : error ? (
							<Card>
								<CardContent className="py-12 text-center">
									<Briefcase className="mx-auto mb-4 size-12 text-red-300" />
									<p className="text-slate-600">Error loading jobs</p>
									<p className="text-sm text-slate-500">{error}</p>
								</CardContent>
							</Card>
						) : jobs.length === 0 ? (
							<Card>
								<CardContent className="py-12 text-center">
									<Briefcase className="mx-auto mb-4 size-12 text-slate-300" />
									<p className="text-slate-600">No jobs available yet.</p>
									<p className="text-sm text-slate-500">
										Check back soon for new opportunities!
									</p>
								</CardContent>
							</Card>
						) : (
							<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
								{jobs.map((job) => (
									<Card
										key={job.id}
										className="hover:shadow-lg hover:border-cyan-300 transition-all"
									>
										<CardContent className="p-6">
											<div className="mb-4 flex items-start justify-between">
												<div>
													<h3 className="text-lg font-bold text-slate-900">
														{job.title}
													</h3>
													<p className="text-sm text-cyan-600 font-semibold">
														{job.postedBy.name}
													</p>
												</div>
												<Star className="size-5 text-yellow-400 fill-yellow-400 shrink-0" />
											</div>

											<div className="mb-4 space-y-2 text-sm text-slate-600">
												<div className="flex items-center gap-2">
													<MapPin className="size-4 text-cyan-600" />
													<span>
														{job.location || "Remote"}
														{job.isRemote && " • Remote"}
													</span>
												</div>
												<div className="flex items-center gap-2">
													<DollarSign className="size-4 text-cyan-600" />
													<span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
												</div>
												{job.skills && job.skills.length > 0 && (
													<div className="flex flex-wrap gap-1 pt-2">
														{job.skills.slice(0, 3).map((skill) => (
															<span
																key={skill}
																className="inline-block rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700"
															>
																{skill}
															</span>
														))}
														{job.skills.length > 3 && (
															<span className="inline-block rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
																+{job.skills.length - 3}
															</span>
														)}
													</div>
												)}
											</div>

											<p className="mb-4 line-clamp-2 text-sm text-slate-600">
												{job.description}
											</p>

											<Button 
												className="w-full rounded-lg"
												onClick={() => handleApplyClick(job.id)}
											>
												{session?.user ? "View Details & Apply" : "View & Sign in to Apply"}
											</Button>
										</CardContent>
									</Card>
								))}
							</div>
						)}
					</div>
				</div>
			</main>
		</div>
	);
}
