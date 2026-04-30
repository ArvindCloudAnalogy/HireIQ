"use client";

import { useEffect, useState } from "react";
import { Search, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import JobCard from "./JobCard";
import { useJobs } from "@/hooks/useJobs";

interface JobListProps {
	isHRView?: boolean;
	showActions?: boolean;
	onJobDeleted?: () => void;
}

export default function JobList({
	isHRView = false,
	showActions = false,
	onJobDeleted,
}: JobListProps) {
	const [currentPage, setCurrentPage] = useState(1);
	const [searchQuery, setSearchQuery] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");

	const { jobs, pagination, loading, error, fetchJobs, deleteJob } = useJobs({
		page: currentPage,
		search: debouncedSearch,
		autoFetch: true,
	});

	// Debounce search
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchQuery);
			setCurrentPage(1);
		}, 500);

		return () => clearTimeout(timer);
	}, [searchQuery]);

	const handleDeleteJob = async (id: string) => {
		await deleteJob(id);
		if (onJobDeleted) {
			onJobDeleted();
		}
	};

	if (error) {
		return (
			<Card className="p-6 text-center">
				<p className="text-red-600">Error: {error}</p>
				<Button
					onClick={() => fetchJobs(currentPage, debouncedSearch)}
					className="mt-4"
				>
					Try Again
				</Button>
			</Card>
		);
	}

	return (
		<div className="space-y-6">
			{/* Search */}
			<div className="flex gap-2">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
					<Input
						placeholder="Search jobs by title, description, or location..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="pl-10"
					/>
				</div>
			</div>

			{/* Jobs Grid */}
			<div className="space-y-4">
				{loading && jobs.length === 0 ? (
					<Card className="flex min-h-64 items-center justify-center">
						<div className="text-center">
							<Loader2 className="mx-auto h-8 w-8 animate-spin text-slate-400" />
							<p className="mt-4 text-slate-600">Loading jobs...</p>
						</div>
					</Card>
				) : jobs.length === 0 ? (
					<Card className="p-12 text-center">
						<p className="text-slate-600">
							{debouncedSearch
								? "No jobs found matching your search."
								: "No jobs available at the moment."}
						</p>
						{debouncedSearch && (
							<Button
								variant="outline"
								onClick={() => setSearchQuery("")}
								className="mt-4"
							>
								Clear Search
							</Button>
						)}
					</Card>
				) : (
					<>
						{jobs.map((job) => (
							<JobCard
								key={job.id}
								job={job}
								isHRView={isHRView}
								showActions={showActions}
								onDelete={handleDeleteJob}
							/>
						))}
					</>
				)}
			</div>

			{/* Pagination */}
			{pagination.pages > 1 && (
				<div className="flex items-center justify-between">
					<div className="text-sm text-slate-600">
						Showing {(currentPage - 1) * pagination.perPage + 1} to{" "}
						{Math.min(currentPage * pagination.perPage, pagination.total)} of{" "}
						{pagination.total} jobs
					</div>

					<div className="flex gap-2">
						<Button
							variant="outline"
							disabled={currentPage === 1 || loading}
							onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
						>
							Previous
						</Button>

						{Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
							const pageNum = currentPage > 3 ? currentPage - 2 + i : i + 1;
							if (pageNum > pagination.pages) return null;
							return (
								<Button
									key={pageNum}
									variant={currentPage === pageNum ? "default" : "outline"}
									onClick={() => setCurrentPage(pageNum)}
									disabled={loading}
								>
									{pageNum}
								</Button>
							);
						})}

						<Button
							variant="outline"
							disabled={currentPage === pagination.pages || loading}
							onClick={() =>
								setCurrentPage((p) => Math.min(pagination.pages, p + 1))
							}
						>
							Next
						</Button>
					</div>
				</div>
			)}
		</div>
	);
}
