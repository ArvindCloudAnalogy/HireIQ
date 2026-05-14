"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

export const PIPELINE_STAGES = [
	"APPLIED",
	"SCREENING",
	"INTERVIEW",
	"OFFER",
	"HIRED",
	"REJECTED",
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export interface PipelineApplication {
	id: string;
	createdAt: string;
	stage: PipelineStage;
	aiScore?: number | null;
	resumeUrl?: string | null;
	candidate?: { id: string; name?: string | null; email?: string | null } | null;
	job?: {
		id: string;
		title: string;
		location?: string | null;
		isRemote?: boolean;
		postedBy?: { id?: string; name?: string | null } | null;
	} | null;
	coverLetter?: string | null;
}

export const PIPELINE_STAGE_META: Record<
	PipelineStage,
	{
		label: string;
		accent: string;
		softAccent: string;
		badge: string;
		empty: string;
	}
> = {
	APPLIED: {
		label: "Applied",
		accent: "border-sky-300/80 bg-sky-500",
		softAccent: "bg-sky-50 text-sky-700",
		badge: "bg-sky-100 text-sky-700",
		empty: "Drop new applicants here",
	},
	SCREENING: {
		label: "Screening",
		accent: "border-amber-300/80 bg-amber-500",
		softAccent: "bg-amber-50 text-amber-700",
		badge: "bg-amber-100 text-amber-700",
		empty: "Move candidates under review here",
	},
	INTERVIEW: {
		label: "Interview",
		accent: "border-violet-300/80 bg-violet-500",
		softAccent: "bg-violet-50 text-violet-700",
		badge: "bg-violet-100 text-violet-700",
		empty: "Track live interview progress here",
	},
	OFFER: {
		label: "Offer",
		accent: "border-orange-300/80 bg-orange-500",
		softAccent: "bg-orange-50 text-orange-700",
		badge: "bg-orange-100 text-orange-700",
		empty: "Keep active offers visible here",
	},
	HIRED: {
		label: "Hired",
		accent: "border-emerald-300/80 bg-emerald-500",
		softAccent: "bg-emerald-50 text-emerald-700",
		badge: "bg-emerald-100 text-emerald-700",
		empty: "Successful hires land here",
	},
	REJECTED: {
		label: "Rejected",
		accent: "border-slate-300/80 bg-slate-500",
		softAccent: "bg-slate-50 text-slate-700",
		badge: "bg-slate-200 text-slate-700",
		empty: "Archived candidates appear here",
	},
};

type StageMap = Record<PipelineStage, PipelineApplication[]>;

function emptyStageMap(): StageMap {
	return PIPELINE_STAGES.reduce((accumulator, stage) => {
		accumulator[stage] = [];
		return accumulator;
	}, {} as StageMap);
}

function sortByMostRecent(first: PipelineApplication, second: PipelineApplication) {
	return new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime();
}

export function usePipeline() {
	const [applications, setApplications] = useState<PipelineApplication[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [updatingId, setUpdatingId] = useState<string | null>(null);

	const refresh = useCallback(async () => {
		setLoading(true);
		setError(null);

		try {
			const response = await fetch("/api/applications", {
				credentials: "include",
			});

			if (!response.ok) {
				throw new Error("Failed to fetch pipeline candidates");
			}

			const data = (await response.json()) as PipelineApplication[];
			setApplications([...data].sort(sortByMostRecent));
		} catch (fetchError) {
			const message = fetchError instanceof Error ? fetchError.message : "Failed to load pipeline";
			setError(message);
			toast.error(message);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			void refresh();
		}, 0);

		return () => window.clearTimeout(timeoutId);
	}, [refresh]);

	const moveApplication = useCallback(
		async (applicationId: string, newStage: PipelineStage) => {
			const previousApplications = applications;
			const currentApplication = previousApplications.find((application) => application.id === applicationId);

			if (!currentApplication || currentApplication.stage === newStage) {
				return;
			}

			setUpdatingId(applicationId);
			setApplications((current) =>
				current.map((application) =>
					application.id === applicationId ? { ...application, stage: newStage } : application
				)
			);

			try {
				const response = await fetch("/api/pipeline", {
					method: "PUT",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ applicationId, newStage }),
					credentials: "include",
				});

				if (!response.ok) {
					const payload = (await response.json().catch(() => ({}))) as { error?: string };
					throw new Error(payload.error || "Failed to update pipeline stage");
				}

				const updatedApplication = (await response.json()) as PipelineApplication;
				setApplications((current) =>
					[...current]
						.map((application) =>
							application.id === applicationId ? { ...application, ...updatedApplication } : application
						)
						.sort(sortByMostRecent)
				);

				toast.success("Pipeline updated");
			} catch (moveError) {
				setApplications(previousApplications);
				const message = moveError instanceof Error ? moveError.message : "Failed to update pipeline";
				toast.error(message);
			} finally {
				setUpdatingId(null);
			}
		},
		[applications]
	);

	const groupedApplications = useMemo(() => {
		return applications.reduce<StageMap>((accumulator, application) => {
			accumulator[application.stage].push(application);
			return accumulator;
		}, emptyStageMap());
	}, [applications]);

	const stats = useMemo(() => {
		const totalCandidates = applications.length;
		const inPipeline = applications.filter((application) =>
			["APPLIED", "SCREENING", "INTERVIEW", "OFFER"].includes(application.stage)
		).length;
		const interviews = groupedApplications.INTERVIEW.length;
		const offers = groupedApplications.OFFER.length;
		const hired = groupedApplications.HIRED.length;

		return { totalCandidates, inPipeline, interviews, offers, hired };
	}, [applications, groupedApplications]);

	return {
		applications,
		groupedApplications,
		loading,
		error,
		updatingId,
		stats,
		refresh,
		moveApplication,
	};
}
