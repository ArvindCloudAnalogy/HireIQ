"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Calendar, FileText, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type ApplicationStage =
	| "APPLIED"
	| "SCREENING"
	| "INTERVIEW"
	| "OFFER"
	| "HIRED"
	| "REJECTED";

interface ApplicationCardProps {
	application: {
		id: string;
		stage: ApplicationStage;
		createdAt: string;
		aiScore?: number | null;
		score?: number | null;
		resumeUrl?: string | null;
		candidate?: { id: string; name?: string | null } | null;
		job: {
			id: string;
			title: string;
			location: string | null;
			isRemote: boolean;
			postedBy?: {
				name?: string | null;
			};
		};
	};
	href?: string;
	onClick?: (id: string) => void;
	onViewResume?: (url: string) => void;
}

const stageStyles: Record<ApplicationStage, { label: string; className: string }> = {
	APPLIED: { label: "Applied", className: "bg-blue-100 text-blue-700" },
	SCREENING: { label: "Screening", className: "bg-yellow-100 text-yellow-700" },
	INTERVIEW: { label: "Interview", className: "bg-purple-100 text-purple-700" },
	OFFER: { label: "Offer", className: "bg-green-100 text-green-700" },
	HIRED: { label: "Hired", className: "bg-emerald-100 text-emerald-700" },
	REJECTED: { label: "Rejected", className: "bg-red-100 text-red-700" },
};

export default function ApplicationCard({ application, href, onClick, onViewResume }: ApplicationCardProps) {
	const stage = stageStyles[application.stage];
	const appliedAgo = formatDistanceToNow(new Date(application.createdAt), { addSuffix: true });
	const score = application.aiScore ?? application.score;

	const content = (
		<Card
			className="overflow-hidden transition-shadow hover:shadow-md"
			onClick={onClick ? () => onClick(application.id) : undefined}
		>
			<CardContent className="p-6">
				<div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
					<div className="space-y-3">
						<div>
							<h3 className="text-lg font-semibold text-slate-900">{application.candidate?.name ?? application.job.title}</h3>
							<p className="text-sm text-slate-500">
								{application.job.title} - {application.job.postedBy?.name ?? "Unknown employer"}
							</p>
						</div>

						<div className="flex flex-wrap gap-3 text-sm text-slate-600">
							<div className="flex items-center gap-2">
								<MapPin className="h-4 w-4" />
								<span>
									{application.job.isRemote ? "Remote" : application.job.location || "Location TBA"}
								</span>
							</div>
							<div className="flex items-center gap-2">
								<Calendar className="h-4 w-4" />
								<span>Applied {appliedAgo}</span>
							</div>
						</div>
					</div>

					<div className="flex flex-col items-end gap-2">
						<span className="text-sm text-slate-600">Score: <strong>{score ?? "-"}</strong></span>
						<Badge className={`${stage.className} border-0`}>{stage.label}</Badge>
					</div>
				</div>

				<div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
					<div className="flex items-center gap-3 text-sm text-slate-500">
						<FileText className="h-4 w-4" />
						<span>Application #{application.id.slice(0, 8)}</span>
						{application.resumeUrl && (
							onViewResume ? (
								<button
									className="ml-3 text-sm text-blue-600 underline"
									onClick={(event) => {
										event.stopPropagation();
										if (application.resumeUrl) onViewResume(application.resumeUrl);
									}}
								>
									Resume
								</button>
							) : (
								<a className="ml-3 text-sm text-blue-600 underline" href={application.resumeUrl} target="_blank" rel="noreferrer">Resume</a>
							)
						)}
					</div>

					{href && (
						<Button asChild variant="outline" size="sm">
							<Link href={href}>View Details</Link>
						</Button>
					)}
				</div>
			</CardContent>
		</Card>
	);

	if (onClick) {
		return <div onClick={() => onClick(application.id)}>{content}</div>;
	}

	return content;
}
