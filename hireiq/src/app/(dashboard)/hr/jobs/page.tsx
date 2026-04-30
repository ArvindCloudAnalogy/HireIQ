"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import RoleGuard from "@/components/shared/RoleGuard";
import JobList from "@/components/jobs/JobList";
import { useJobs } from "@/hooks/useJobs";

export default function HRJobsPage() {
	const { fetchJobs } = useJobs();

	const handleJobDeleted = () => {
		fetchJobs(1, "");
	};

	return (
		<RoleGuard allowedRoles={["HR_MANAGER"]}>
			<div className="space-y-6 p-6 md:p-10">
				{/* Header */}
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold text-slate-900">Job Postings</h1>
						<p className="mt-2 text-slate-600">
							Manage all your active job listings and track applications
						</p>
					</div>
					<Link href="/hr/jobs/new">
						<Button>
							<Plus className="mr-2 h-4 w-4" />
							Post New Job
						</Button>
					</Link>
				</div>

				{/* Job List */}
				<JobList
					isHRView={true}
					showActions={true}
					onJobDeleted={handleJobDeleted}
				/>
			</div>
		</RoleGuard>
	);
}
