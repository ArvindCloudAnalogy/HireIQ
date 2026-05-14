"use client";

import { useCallback, useEffect, useState } from "react";

export interface JobData {
	id: string;
	title: string;
	description: string;
	requirements: string;
	skills: string[];
	location: string;
	salaryMin: number | null;
	salaryMax: number | null;
	isRemote: boolean;
	applicationDeadline: string | null;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
	postedBy: {
		id: string;
		name: string;
		email: string;
	};
	_count?: {
		applications: number;
	};
}

export interface JobsResponse {
	data: JobData[];
	pagination: {
		page: number;
		pages: number;
		total: number;
		perPage: number;
	};
}

export interface UseJobsOptions {
	page?: number;
	search?: string;
	autoFetch?: boolean;
}

export function useJobs(options: UseJobsOptions = {}) {
	const { page = 1, search = "", autoFetch = true } = options;
	const [jobs, setJobs] = useState<JobData[]>([]);
	const [pagination, setPagination] = useState({
		page: 1,
		pages: 0,
		total: 0,
		perPage: 10,
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const runFetchJobs = useCallback(async (pageNum = 1, searchQuery = "") => {
		try {
			setError(null);

			const params = new URLSearchParams();
			params.set("page", pageNum.toString());
			if (searchQuery) {
				params.set("search", searchQuery);
			}

			const response = await fetch(`/api/jobs?${params.toString()}`);
			if (!response.ok) {
				throw new Error("Failed to fetch jobs");
			}

			const data: JobsResponse = await response.json();
			setJobs(data.data);
			setPagination(data.pagination);
		} catch (err) {
			const message = err instanceof Error ? err.message : "An error occurred";
			setError(message);
		} finally {
			setLoading(false);
		}
	}, []);

	const fetchJobs = useCallback(async (pageNum = 1, searchQuery = "") => {
		setLoading(true);
		await runFetchJobs(pageNum, searchQuery);
	}, [runFetchJobs]);

	useEffect(() => {
		if (autoFetch) {
			// eslint-disable-next-line react-hooks/set-state-in-effect
			void runFetchJobs(page, search);
		}
	}, [page, search, runFetchJobs, autoFetch]);

	const createJob = useCallback(async (jobData: Partial<JobData>) => {
		try {
			setLoading(true);
			const response = await fetch("/api/jobs", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(jobData),
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.error || "Failed to create job");
			}

			const newJob: JobData = await response.json();
			setJobs((prev) => [newJob, ...prev]);
			return newJob;
		} catch (err) {
			const message = err instanceof Error ? err.message : "An error occurred";
			setError(message);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const updateJob = useCallback(
		async (id: string, jobData: Partial<JobData>) => {
			try {
				setLoading(true);
				const response = await fetch(`/api/jobs/${id}`, {
					method: "PUT",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(jobData),
				});

				if (!response.ok) {
					const error = await response.json();
					throw new Error(error.error || "Failed to update job");
				}

				const updatedJob: JobData = await response.json();
				setJobs((prev) =>
					prev.map((job) => (job.id === id ? updatedJob : job))
				);
				return updatedJob;
			} catch (err) {
				const message = err instanceof Error ? err.message : "An error occurred";
				setError(message);
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[]
	);

	const deleteJob = useCallback(async (id: string) => {
		try {
			setLoading(true);
			const response = await fetch(`/api/jobs/${id}`, {
				method: "DELETE",
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.error || "Failed to delete job");
			}

			setJobs((prev) => prev.filter((job) => job.id !== id));
		} catch (err) {
			const message = err instanceof Error ? err.message : "An error occurred";
			setError(message);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	return {
		jobs,
		pagination,
		loading,
		error,
		fetchJobs,
		createJob,
		updateJob,
		deleteJob,
	};
}

export function useJob(id: string) {
	const [job, setJob] = useState<JobData | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchJob = async () => {
			try {
				setLoading(true);
				setError(null);
				const response = await fetch(`/api/jobs/${id}`);

				if (!response.ok) {
					throw new Error("Failed to fetch job");
				}

				const data: JobData = await response.json();
				setJob(data);
			} catch (err) {
				const message = err instanceof Error ? err.message : "An error occurred";
				setError(message);
			} finally {
				setLoading(false);
			}
		};

		if (id) {
			fetchJob();
		}
	}, [id]);

	return {
		job,
		loading,
		error,
	};
}
