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
	Filter,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import RoleGuard from "@/components/shared/RoleGuard";
import JobList from "@/components/jobs/JobList";
import { useHistoryRestore } from "@/hooks/useHistoryRestore";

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
	const [stats, setStats] = useState<ApplicationStats>({
		total: 0,
		applied: 0,
		screening: 0,
		interview: 0,
		offer: 0,
		rejected: 0,
	});
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetchApplicationStats();
	}, []);

	useHistoryRestore(() => {
		setLoading(true);
		fetchApplicationStats();
	}, []);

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
		} finally {
			setLoading(false);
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
									<JobList isHRView={false} showActions={false} />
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