"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Briefcase, Users, TrendingUp, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import RoleGuard from "@/components/shared/RoleGuard";

interface HRStats {
	activeJobs: number;
	totalApplicants: number;
	inPipeline: number;
	offersMade: number;
}

export default function HRDashboard() {
	const { data: session } = useSession();
	const [stats, setStats] = useState<HRStats>({
		activeJobs: 0,
		totalApplicants: 0,
		inPipeline: 0,
		offersMade: 0,
	});
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let isMounted = true;

		const fetchStats = async () => {
			try {
				const response = await fetch("/api/hr/stats");

				if (!response.ok) {
					throw new Error("Failed to fetch HR stats");
				}

				const data = (await response.json()) as HRStats;

				if (isMounted) {
					setStats(data);
				}
			} catch (error) {
				console.error("Failed to load HR stats:", error);
			} finally {
				if (isMounted) {
					setLoading(false);
				}
			}
		};

		void fetchStats();

		return () => {
			isMounted = false;
		};
	}, []);

	return (
		<RoleGuard allowedRoles={["HR_MANAGER"]}>
			<div className="space-y-8 p-6 md:p-10">
				{/* Header */}
				<div>
					<h1 className="text-3xl font-bold text-slate-900">
						Welcome back, {session?.user?.name}! 👋
					</h1>
					<p className="mt-2 text-slate-600">
						Manage jobs, view candidates, and track your hiring pipeline
					</p>
				</div>

				{/* Quick Stats */}
				<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">Active Jobs</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">
										{loading ? "..." : stats.activeJobs}
									</p>
								</div>
								<Briefcase className="size-12 text-blue-500 opacity-20" />
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">Total Applicants</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">
										{loading ? "..." : stats.totalApplicants}
									</p>
								</div>
								<Users className="size-12 text-green-500 opacity-20" />
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">In Pipeline</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">
										{loading ? "..." : stats.inPipeline}
									</p>
								</div>
								<TrendingUp className="size-12 text-purple-500 opacity-20" />
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">Offers Made</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">
										{loading ? "..." : stats.offersMade}
									</p>
								</div>
								<FileText className="size-12 text-orange-500 opacity-20" />
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Quick Actions */}
				<div className="grid gap-6 md:grid-cols-2">
					<Card>
						<CardHeader>
							<CardTitle>Post a New Job</CardTitle>
							<CardDescription>Create a new job opening and start recruiting</CardDescription>
						</CardHeader>
						<CardContent>
							<Button asChild className="w-full">
								<Link href="/hr/jobs/new">Create Job Posting</Link>
							</Button>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>View Pipeline</CardTitle>
							<CardDescription>Track candidates through your hiring stages</CardDescription>
						</CardHeader>
						<CardContent>
							<Button asChild variant="outline" className="w-full">
								<Link href="/hr/pipeline">Go to Pipeline</Link>
							</Button>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Browse Candidates</CardTitle>
							<CardDescription>View all applications and their profiles</CardDescription>
						</CardHeader>
						<CardContent>
							<Button asChild variant="outline" className="w-full">
								<Link href="/hr/candidates">View Candidates</Link>
							</Button>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Manage Jobs</CardTitle>
							<CardDescription>Edit, update, or close existing job postings</CardDescription>
						</CardHeader>
						<CardContent>
							<Button asChild variant="outline" className="w-full">
								<Link href="/hr/jobs">Manage Jobs</Link>
							</Button>
						</CardContent>
					</Card>
				</div>

				{/* Recent Activity */}
				<Card>
					<CardHeader>
						<CardTitle>Recent Activity</CardTitle>
						<CardDescription>Latest updates in your hiring pipeline</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="flex items-center justify-between border-l-2 border-slate-200 py-2 pl-4">
								<div>
									<p className="font-medium text-slate-900">No recent activity</p>
									<p className="text-sm text-slate-500">Create your first job to get started</p>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</RoleGuard>
	);
}
