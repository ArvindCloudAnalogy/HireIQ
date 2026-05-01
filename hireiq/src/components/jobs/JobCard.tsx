"use client";

import { formatDistanceToNow } from "date-fns";
import { MapPin, Briefcase, Users, Trash2, Edit2, Calendar } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { JobData } from "@/hooks/useJobs";

interface JobCardProps {
	job: JobData;
	onDelete?: (id: string) => void;
	isHRView?: boolean;
	showActions?: boolean;
}

export default function JobCard({
	job,
	onDelete,
	isHRView = false,
	showActions = false,
}: JobCardProps) {
	const handleDelete = async () => {
		if (!confirm("Are you sure you want to delete this job?")) {
			return;
		}

		try {
			const response = await fetch(`/api/jobs/${job.id}`, {
				method: "DELETE",
			});

			if (!response.ok) {
				throw new Error("Failed to delete job");
			}

			toast.success("Job deleted successfully");
			if (onDelete) {
				onDelete(job.id);
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : "An error occurred";
			toast.error(message);
		}
	};

	const salaryRange =
		job.salaryMin && job.salaryMax
			? `₹${job.salaryMin.toLocaleString()} - ₹${job.salaryMax.toLocaleString()}`
			: job.salaryMin
				? `₹${job.salaryMin.toLocaleString()}+`
				: job.salaryMax
					? `Up to ₹${job.salaryMax.toLocaleString()}`
					: null;

	const deadline = job.applicationDeadline
		? new Date(job.applicationDeadline)
		: null;

	const isDeadlinePassed = deadline && deadline < new Date();

	return (
		<Card className="overflow-hidden transition-shadow hover:shadow-lg">
			<CardContent className="p-6">
				<div className="mb-4 flex items-start justify-between">
					<div className="flex-1">
						<Link href={`/jobs/${job.id}`}>
							<h3 className="text-xl font-bold text-slate-900 hover:text-blue-600">
								{job.title}
							</h3>
						</Link>
						<p className="text-sm text-slate-500">
							Posted by {job.postedBy.name}
						</p>
					</div>
					{showActions && (
						<div className="flex gap-2">
							<Link href={`/hr/jobs/${job.id}`}>
								<Button
									size="sm"
									variant="outline"
									className="h-8 w-8 p-0"
									title="Edit job"
								>
									<Edit2 className="h-4 w-4" />
								</Button>
							</Link>
							<Button
								size="sm"
								variant="outline"
								className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
								onClick={handleDelete}
								title="Delete job"
							>
								<Trash2 className="h-4 w-4" />
							</Button>
						</div>
					)}
				</div>

				{/* Description Preview */}
				<p className="mb-4 line-clamp-2 text-slate-600">
					{job.description}
				</p>

				{/* Skills */}
				<div className="mb-4 flex flex-wrap gap-2">
					{job.skills.slice(0, 3).map((skill) => (
						<Badge key={skill} variant="secondary">
							{skill}
						</Badge>
					))}
					{job.skills.length > 3 && (
						<Badge variant="secondary">+{job.skills.length - 3} more</Badge>
					)}
				</div>

				{/* Meta Information */}
				<div className="mb-4 space-y-2 text-sm text-slate-600">
					<div className="flex items-center gap-2">
						<MapPin className="h-4 w-4" />
						<span>
							{job.isRemote ? "Remote" : job.location || "Location TBA"}
							{job.isRemote && job.location && ` • ${job.location}`}
						</span>
					</div>

					{salaryRange && (
						<div className="flex items-center gap-2">
							<Briefcase className="h-4 w-4" />
							<span>{salaryRange}</span>
						</div>
					)}

					{isHRView && job._count && (
						<div className="flex items-center gap-2">
							<Users className="h-4 w-4" />
							<span>{job._count.applications} application(s)</span>
						</div>
					)}

					{deadline && (
						<div className="flex items-center gap-2">
							<Calendar className="h-4 w-4" />
							<span
								className={
									isDeadlinePassed ? "text-red-600" : "text-slate-600"
								}
							>
								{isDeadlinePassed
									? "Deadline passed"
									: `Deadline: ${formatDistanceToNow(deadline, { addSuffix: true })}`}
							</span>
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="flex items-center justify-between border-t border-slate-200 pt-4">
					<span className="text-xs text-slate-500">
						{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
					</span>
					<Link href={`/jobs/${job.id}`}>
						<Button size="sm" variant="outline">
							View Details
						</Button>
					</Link>
				</div>
			</CardContent>
		</Card>
	);
}
