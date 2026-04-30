"use client";

import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import RoleGuard from "@/components/shared/RoleGuard";
import JobForm from "@/components/jobs/JobForm";
import { useJob } from "@/hooks/useJobs";
import { Card } from "@/components/ui/card";

export default function EditJobPage() {
	const { id } = useParams();
	const { job, loading, error } = useJob(id as string);

	return (
		<RoleGuard allowedRoles={["HR_MANAGER"]}>
			<div className="space-y-6 p-6 md:p-10">
				{/* Header */}
				<div>
					<h1 className="text-3xl font-bold text-slate-900">Edit Job Posting</h1>
					<p className="mt-2 text-slate-600">Update job details and requirements</p>
				</div>

				{/* Content */}
				{loading ? (
					<Card className="flex min-h-96 items-center justify-center">
						<div className="text-center">
							<Loader2 className="mx-auto h-8 w-8 animate-spin text-slate-400" />
							<p className="mt-4 text-slate-600">Loading job...</p>
						</div>
					</Card>
				) : error ? (
					<Card className="p-6 text-center text-red-600">{error}</Card>
				) : job ? (
					<JobForm job={job} />
				) : (
					<Card className="p-6 text-center text-slate-600">
						Job not found
					</Card>
				)}
			</div>
		</RoleGuard>
	);
}