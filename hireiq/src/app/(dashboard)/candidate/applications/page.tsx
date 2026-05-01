"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Filter, Loader2 } from "lucide-react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ApplicationCard from "@/components/applications/ApplicationCard";
import { useHistoryRestore } from "@/hooks/useHistoryRestore";

interface Application {
	id: string;
	stage: "APPLIED" | "SCREENING" | "INTERVIEW" | "OFFER" | "HIRED" | "REJECTED";
	createdAt: string;
	job: {
		id: string;
		title: string;
		location: string | null;
		isRemote: boolean;
		postedBy?: {
			name?: string | null;
		};
	};
}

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

		void fetchApplications();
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
		void fetchApplications();
	}, [applications.length]);

	async function fetchApplications() {
		try {
			const res = await fetch("/api/applications");
			if (!res.ok) {
				console.error("Failed to fetch applications", res.status);
				setLoading(false);
				return;
			}
			const data = await res.json();
			setApplications(data);
			setFilteredApplications(data);
		} catch (e) {
			console.error(e);
		} finally {
			setLoading(false);
		}
	}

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
							<SelectItem value="HIRED">Hired</SelectItem>
						</SelectContent>
					</Select>
				</div>

				{/* Applications list */}
				{filteredApplications.length === 0 ? (
					<div className="text-center text-slate-600">No applications found.</div>
				) : (
					<div className="grid gap-4">
						{filteredApplications.map((application) => (
							<ApplicationCard
								key={application.id}
								application={application}
								href={`/candidate/applications/${application.id}`}
							/>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
