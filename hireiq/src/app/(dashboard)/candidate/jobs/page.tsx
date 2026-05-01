"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Briefcase, MapPin, DollarSign, Star, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import RoleGuard from "@/components/shared/RoleGuard";

interface Job {
	id: string;
	title: string;
	description: string;
	location?: string | null;
	isRemote: boolean;
	skills: string[];
	salaryMin?: number | null;
	salaryMax?: number | null;
	postedBy: {
		name: string;
	};
}

export default function CandidateJobsPage() {
	const { data: session } = useSession();
	const [jobs, setJobs] = useState<Job[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [skillFilter, setSkillFilter] = useState<string>("ALL");
	const [locationFilter, setLocationFilter] = useState<string>("ALL");
	const [salaryFilter, setSalaryFilter] = useState<string>("ALL");

	useEffect(() => {
		const fetchJobs = async () => {
			try {
				setLoading(true);
				const response = await fetch("/api/jobs");
				if (!response.ok) throw new Error("Failed to fetch jobs");
				const responseData = await response.json();
				// API may return { data: [...] } or an array directly
				setJobs(responseData.data || responseData || []);
				setError(null);
			} catch (err) {
				setError(err instanceof Error ? err.message : "An error occurred");
				setJobs([]);
			} finally {
				setLoading(false);
			}
		};

		void fetchJobs();
	}, []);

	const availableSkills = useMemo(() => Array.from(new Set(jobs.flatMap((j) => j.skills))).sort(), [jobs]);

	const formatSalary = (min?: number | null, max?: number | null) => {
		if (!min && !max) return "Competitive";
		if (min && max) return `$${(min / 1000).toFixed(0)}k - $${(max / 1000).toFixed(0)}k`;
		if (min) return `$${(min / 1000).toFixed(0)}k+`;
		if (max) return `Up to $${(max / 1000).toFixed(0)}k`;
		return "Competitive";
	};

	const filteredJobs = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();
		const salaryThresholds: Record<string, number> = {
			ALL: 0,
			50000: 50000,
			75000: 75000,
			100000: 100000,
			150000: 150000,
		};

		return jobs.filter((job) => {
			const matchesSearch =
				!query ||
				job.title.toLowerCase().includes(query) ||
				job.description.toLowerCase().includes(query) ||
				(job.location || "").toLowerCase().includes(query) ||
				job.skills.some((skill) => skill.toLowerCase().includes(query));

			const matchesSkill = skillFilter === "ALL" || job.skills.includes(skillFilter);

			const matchesLocation =
				locationFilter === "ALL" ||
				(locationFilter === "REMOTE" && job.isRemote) ||
				(locationFilter === "ONSITE" && !job.isRemote) ||
				(locationFilter !== "REMOTE" && locationFilter !== "ONSITE" &&
					(job.location || "").toLowerCase().includes(locationFilter.toLowerCase()));

			const minSalary = salaryThresholds[salaryFilter] ?? 0;
			const salaryFloor = job.salaryMin ?? job.salaryMax ?? 0;
			const matchesSalary = salaryFilter === "ALL" || salaryFloor >= minSalary;

			return matchesSearch && matchesSkill && matchesLocation && matchesSalary;
		});
	}, [jobs, locationFilter, salaryFilter, searchQuery, skillFilter]);

	return (
		<RoleGuard allowedRoles={["CANDIDATE"]}>
			<div className="min-h-screen bg-linear-to-b from-slate-50 to-white">
				<div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
					{/* Header */}
					<div className="mb-8">
						<h1 className="text-3xl font-bold text-slate-900">Browse Jobs</h1>
						<p className="mt-2 text-slate-600">Explore {jobs.length} available job opportunities</p>
					</div>

					{/* Filters */}
					<div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4 mb-6">
						<div className="md:col-span-2">
							<Input
								placeholder="Search by title, description, skill, or location"
								value={searchQuery}
								onChange={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
							/>
						</div>

						<Select value={skillFilter} onValueChange={(v) => setSkillFilter(v)}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by skill" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="ALL">All skills</SelectItem>
								{availableSkills.map((skill) => (
									<SelectItem key={skill} value={skill}>
										{skill}
									</SelectItem>
								))}
							</SelectContent>
						</Select>

						<Select value={locationFilter} onValueChange={(v) => setLocationFilter(v)}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by location" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="ALL">All locations</SelectItem>
								<SelectItem value="REMOTE">Remote</SelectItem>
								<SelectItem value="ONSITE">On-site</SelectItem>
							</SelectContent>
						</Select>

						<Select value={salaryFilter} onValueChange={(v) => setSalaryFilter(v)}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by salary" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="ALL">Any salary</SelectItem>
								<SelectItem value="50000">$50k+</SelectItem>
								<SelectItem value="75000">$75k+</SelectItem>
								<SelectItem value="100000">$100k+</SelectItem>
								<SelectItem value="150000">$150k+</SelectItem>
							</SelectContent>
						</Select>
					</div>

					{/* Jobs Grid */}
					<div className="space-y-4">
						{loading ? (
							<Card>
								<CardContent className="py-12 text-center">
									<Loader2 className="mx-auto mb-4 h-12 w-12 text-blue-500 animate-spin" />
									<p className="text-slate-600">Loading jobs...</p>
								</CardContent>
							</Card>
						) : error ? (
							<Card>
								<CardContent className="py-12 text-center">
									<Briefcase className="mx-auto mb-4 h-12 w-12 text-red-300" />
									<p className="text-slate-600">Error loading jobs</p>
									<p className="text-sm text-slate-500">{error}</p>
								</CardContent>
							</Card>
						) : filteredJobs.length === 0 ? (
							<Card>
								<CardContent className="py-12 text-center">
									<Briefcase className="mx-auto mb-4 h-12 w-12 text-slate-300" />
									<p className="text-slate-600">No jobs match your filters.</p>
									<p className="text-sm text-slate-500">Try clearing one of the filters or search terms.</p>
								</CardContent>
							</Card>
						) : (
							<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
								{filteredJobs.map((job) => (
									<Card key={job.id} className="hover:shadow-lg hover:border-cyan-300 transition-all">
										<CardContent className="p-6">
											<div className="mb-4 flex items-start justify-between">
												<div>
													<h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
													<p className="text-sm text-cyan-600 font-semibold">{job.postedBy.name}</p>
												</div>
												<Star className="h-5 text-yellow-400" />
											</div>

											<div className="mb-4 space-y-2 text-sm text-slate-600">
												<div className="flex items-center gap-2">
													<MapPin className="h-4 text-cyan-600" />
													<span>{job.location || "Remote"}{job.isRemote ? " • Remote" : ""}</span>
												</div>
												<div className="flex items-center gap-2">
													<DollarSign className="h-4 text-cyan-600" />
													<span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
												</div>
												{job.skills && job.skills.length > 0 && (
													<div className="flex flex-wrap gap-1 pt-2">
														{job.skills.slice(0, 3).map((skill) => (
															<span key={skill} className="inline-block rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">{skill}</span>
														))}
														{job.skills.length > 3 && <span className="inline-block rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">+{job.skills.length - 3}</span>}
													</div>
												)}
											</div>

											<p className="mb-4 line-clamp-2 text-sm text-slate-600">{job.description}</p>

											<Button asChild className="w-full rounded-lg">
												<Link href={`/candidate/jobs/${job.id}`}>View Details & Apply</Link>
											</Button>
										</CardContent>
									</Card>
								))}
							</div>
						)}
					</div>

					{/* Back to Dashboard */}
					<div className="mt-6">
						<Button asChild variant="outline">
							<Link href="/candidate">Back to Dashboard</Link>
						</Button>
					</div>
				</div>
			</div>
		</RoleGuard>
	);
}
