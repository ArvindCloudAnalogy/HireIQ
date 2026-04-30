"use client";

import RoleGuard from "@/components/shared/RoleGuard";
import JobForm from "@/components/jobs/JobForm";

export default function NewJobPage() {
	return (
		<RoleGuard allowedRoles={["HR_MANAGER"]}>
			<div className="space-y-6 p-6 md:p-10">
				{/* Header */}
				<div>
					<h1 className="text-3xl font-bold text-slate-900">Post a New Job</h1>
					<p className="mt-2 text-slate-600">
						Create a new job posting to attract qualified candidates
					</p>
				</div>

				{/* Form */}
				<JobForm />
			</div>
		</RoleGuard>
	);
}