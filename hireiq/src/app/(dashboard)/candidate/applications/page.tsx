"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FileText, MapPin, Calendar, Filter, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useHistoryRestore } from "@/hooks/useHistoryRestore";

interface Application {
	id: string;
	stage: "APPLIED" | "SCREENING" | "INTERVIEW" | "OFFER" | "HIRED" | "REJECTED";
	createdAt: string;
	job: {
		id: string;
		title: string;
		location: string;
		postedBy?: {
			name?: string;
		};
	};
}

const stageColors: Record<string, { bg: string; text: string; label: string }> = {
	APPLIED: { bg: "bg-blue-100", text: "text-blue-700", label: "Applied" },
	SCREENING: { bg: "bg-yellow-100", text: "text-yellow-700", label: "Screening" },
	INTERVIEW: { bg: "bg-purple-100", text: "text-purple-700", label: "Interview" },
	OFFER: { bg: "bg-green-100", text: "text-green-700", label: "Offer" },
	HIRED: { bg: "bg-emerald-100", text: "text-emerald-700", label: "Hired" },
	REJECTED: { bg: "bg-red-100", text: "text-red-700", label: "Rejected" },
};

export default function ApplicationsPage() {
	const { data: session } = useSession();
	const router = useRouter();

	const [applications, setApplications] = useState<Application[]>([]);
	const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
	const [loading, setLoading] = useState(true);
	const [filter, setFilter] = useState<string>("ALL");

	useEffect(() => {
		if (!session) {
			router.push("/login");
			return;
		}

		fetchApplications();
	}, [session]);

	useEffect(() => {
		if (filter === "ALL") {
			setFilteredApplications(applications);
		} else {
			setFilteredApplications(applications.filter((app) => app.stage === filter));
		}
	}, [filter, applications]);

	useHistoryRestore(() => {
		setLoading(true);
		fetchApplications();
	}, [applications.length]);

	const fetchApplications = async () => {
		try {
			const response = await fetch("/api/applications");
			if (!response.ok) {
				console.error("Failed to fetch applications:", response.status);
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
			setApplications(data);
			setFilteredApplications(data);
		} catch (error) {
			console.error("Failed to fetch applications:", error);
		} finally {
			setLoading(false);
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
					<h1 className="text-3xl font-bold text-slate-900">My Applications</h1>
					<p className="mt-2 text-slate-600">Track and manage all your job applications</p>
				</div>

				{/* Filter */}
				<div className="mb-6 flex items-center gap-4">
					<Filter size={20} className="text-slate-500" />
					<Select value={filter} onValueChange={setFilter}>
						<SelectTrigger className="w-48">
							<SelectValue placeholder="Filter by stage" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="ALL">All Applications</SelectItem>
							<SelectItem value="APPLIED">Applied</SelectItem>
							<SelectItem value="SCREENING">Screening</SelectItem>
							<SelectItem value="INTERVIEW">Interview</SelectItem>
							<SelectItem value="OFFER">Offer</SelectItem>
							<SelectItem value="HIRED">Hired</SelectItem>
							<SelectItem value="REJECTED">Rejected</SelectItem>
						</SelectContent>
					</Select>
				</div>

				{/* Applications List */}
				{filteredApplications.length === 0 ? (
					<Card>
						<CardContent className="py-12 text-center">
							<FileText className="mx-auto mb-4 text-slate-300" size={48} />
							<p className="text-slate-500">
								{filter === "ALL"
									? "No applications yet. Start applying to jobs!"
									: `No applications in ${filter} stage.`}
							</p>
							{filter === "ALL" && (
								<Button className="mt-4" onClick={() => router.push("/candidate")}>
									Browse Jobs
								</Button>
							)}
						</CardContent>
					</Card>
				) : (
					<div className="space-y-4">
						{filteredApplications.map((application) => {
							const stageInfo = stageColors[application.stage];
							const applicationDate = new Date(application.createdAt).toLocaleDateString();

							return (
								<Card
									key={application.id}
									className="hover:shadow-md transition-shadow cursor-pointer"
									onClick={() => router.push(`/candidate/applications/${application.id}`)}
								>
									<CardContent className="pt-6">
										<div className="flex items-start justify-between">
											<div className="flex-1">
												<div className="flex items-start gap-3">
													<div className="rounded-lg bg-blue-50 p-3">
														<FileText className="text-blue-600" size={24} />
													</div>
													<div>
														<h3 className="text-lg font-semibold text-slate-900">
															{application.job.title}
														</h3>
														<p className="text-sm text-slate-600">
															{application.job.postedBy?.name ?? "Unknown"}
														</p>
														<div className="mt-3 flex flex-wrap gap-3">
															<div className="flex items-center gap-1 text-sm text-slate-600">
																<MapPin size={16} />
																{application.job.location ?? "—"}
															</div>
															<div className="flex items-center gap-1 text-sm text-slate-600">
																<Calendar size={16} />
																Applied: {applicationDate}
															</div>
														</div>
													</div>
												</div>
											</div>
											<Badge className={`${stageInfo.bg} ${stageInfo.text} border-0`}>
												{stageInfo.label}
											</Badge>
										</div>
									</CardContent>
								</Card>
							);
						})}
					</div>
				)}
			</div>
		</div>
	);
}
