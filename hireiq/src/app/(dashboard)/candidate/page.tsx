"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
	Briefcase,
	CheckCircle,
	Clock,
	FileText,
	MapPin,
	Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RoleGuard from "@/components/shared/RoleGuard";
import { useHistoryRestore } from "@/hooks/useHistoryRestore";

interface Job {
	id: string;
	title: string;
	description: string;
	location: string;
	isRemote: boolean;
	skills: string[];
	postedBy: {
		name: string;
	};
}

interface ApplicationStats {
	total: number;
	applied: number;
	screening: number;
	interview: number;
	offer: number;
	rejected: number;
}

export default function CandidateDashboard() {
	const { data: session } = useSession();
	const [jobs, setJobs] = useState<Job[]>([]);
	const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
	const [stats, setStats] = useState<ApplicationStats>({
		total: 0,
		applied: 0,
		screening: 0,
		interview: 0,
		offer: 0,
		rejected: 0,
	});
	const [searchTerm, setSearchTerm] = useState("");
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetchJobs();
		fetchApplicationStats();
	}, []);

	useHistoryRestore(() => {
		setLoading(true);
		fetchJobs();
		fetchApplicationStats();
	}, [jobs.length]);

	useEffect(() => {
		const filtered = jobs.filter((job) =>
			job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
			job.skills.some((skill) => skill.toLowerCase().includes(searchTerm.toLowerCase()))
		);
		setFilteredJobs(filtered);
	}, [searchTerm, jobs]);

	const fetchJobs = async () => {
		try {
			const response = await fetch("/api/jobs");
			if (!response.ok) {
				console.error("Failed to fetch jobs:", response.status);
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
			setJobs(data);
			setFilteredJobs(data);
		} catch (error) {
			console.error("Failed to fetch jobs:", error);
		} finally {
			setLoading(false);
		}
	};

	const fetchApplicationStats = async () => {
		try {
			const response = await fetch("/api/applications/stats");
			if (!response.ok) {
				console.error("Failed to fetch stats:", response.status);
				return;
			}
			const contentType = response.headers.get("content-type");
			if (!contentType?.includes("application/json")) {
				console.error("Invalid response type:", contentType);
				return;
			}
			const data = await response.json();
			setStats(data);
		} catch (error) {
			console.error("Failed to fetch stats:", error);
		}
	};

	return (
		<RoleGuard allowedRoles={["CANDIDATE"]}>
			<div className="min-h-screen bg-linear-to-b from-slate-50 to-white">
				<div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
					{/* Header */}
					<div className="mb-8">
						<h1 className="text-4xl font-bold text-slate-900">
							Welcome back, {session?.user?.name}!
						</h1>
						<p className="mt-2 text-slate-600">
							Browse opportunities and manage your applications
						</p>
					</div>

					{/* Stats Grid */}
					<div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-slate-600">Total Applications</p>
										<p className="text-2xl font-bold text-slate-900">{stats.total}</p>
									</div>
									<Briefcase className="text-blue-500" size={32} />
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-slate-600">Applied</p>
										<p className="text-2xl font-bold text-slate-900">{stats.applied}</p>
									</div>
									<FileText className="text-slate-500" size={32} />
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-slate-600">Screening</p>
										<p className="text-2xl font-bold text-slate-900">{stats.screening}</p>
									</div>
									<Clock className="text-yellow-500" size={32} />
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-slate-600">Interview</p>
										<p className="text-2xl font-bold text-slate-900">{stats.interview}</p>
									</div>
									<Briefcase className="text-purple-500" size={32} />
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-slate-600">Offers</p>
										<p className="text-2xl font-bold text-slate-900">{stats.offer}</p>
									</div>
									<CheckCircle className="text-green-500" size={32} />
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardContent className="pt-6">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-sm text-slate-600">Rejected</p>
										<p className="text-2xl font-bold text-slate-900">{stats.rejected}</p>
									</div>
									<FileText className="text-red-500" size={32} />
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Main Content */}
					<Tabs defaultValue="opportunities" className="w-full">
						<TabsList>
							<TabsTrigger value="opportunities">Job Opportunities</TabsTrigger>
							<TabsTrigger value="applications">My Applications</TabsTrigger>
							<TabsTrigger value="interviews">Interviews</TabsTrigger>
						</TabsList>

						<TabsContent value="opportunities" className="mt-6">
							<Card>
								<CardHeader>
									<CardTitle>Available Opportunities</CardTitle>
									<CardDescription>Find and apply to jobs that match your skills</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="mb-6 flex gap-2">
										<Search className="absolute ml-3 mt-3 text-slate-400" size={20} />
										<Input
											placeholder="Search by title, location, or skills..."
											className="pl-10"
											value={searchTerm}
											onChange={(e) => setSearchTerm(e.target.value)}
										/>
									</div>

									{loading ? (
										<div className="py-8 text-center text-slate-500">Loading jobs...</div>
									) : jobs.length === 0 ? (
										<div className="py-8 text-center">
											<p className="text-slate-500 mb-4">No jobs available yet.</p>
											<p className="text-xs text-slate-400">Jobs will appear here as HR managers post them.</p>
										</div>
									) : filteredJobs.length === 0 ? (
										<div className="py-8 text-center text-slate-500">
											No jobs found matching your search.
										</div>
									) : (
										<div className="space-y-4">
											{filteredJobs.map((job) => (
												<Card key={job.id} className="hover:shadow-md transition-shadow">
													<CardContent className="pt-6">
														<div className="flex items-start justify-between">
															<div className="flex-1">
																<h3 className="text-lg font-semibold text-slate-900">
																	{job.title}
																</h3>
																<p className="mt-1 text-sm text-slate-600">
																	{job.postedBy.name}
																</p>
																<div className="mt-3 flex flex-wrap gap-2">
																	<div className="flex items-center gap-1 text-sm text-slate-600">
																		<MapPin size={16} />
																		{job.location}
																		{job.isRemote && " (Remote)"}
																	</div>
																</div>
																<div className="mt-3 flex flex-wrap gap-1">
																	{job.skills.slice(0, 3).map((skill) => (
																		<span
																			key={skill}
																			className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700"
																		>
																			{skill}
																		</span>
																	))}
																	{job.skills.length > 3 && (
																		<span className="text-xs text-slate-500">
																			+{job.skills.length - 3} more
																		</span>
																	)}
																</div>
															</div>
															<Link href={`/candidate/apply/${job.id}`}>
																<Button>Apply Now</Button>
															</Link>
														</div>
													</CardContent>
												</Card>
											))}
										</div>
									)}
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="applications" className="mt-6">
							<Card>
								<CardHeader>
									<CardTitle>My Applications</CardTitle>
									<CardDescription>Track your job applications and their status</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="text-center py-8 text-slate-500">
										<p>View your applications on the applications page</p>
										<Link href="/candidate/applications">
											<Button className="mt-4">Go to Applications</Button>
										</Link>
									</div>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="interviews" className="mt-6">
							<Card>
								<CardHeader>
									<CardTitle>Scheduled Interviews</CardTitle>
									<CardDescription>View and manage your interview schedule</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="text-center py-8 text-slate-500">
										<p>View your interviews on the interviews page</p>
										<Link href="/candidate/interviews">
											<Button className="mt-4">Go to Interviews</Button>
										</Link>
									</div>
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				</div>
			</div>
		</RoleGuard>
	);
}