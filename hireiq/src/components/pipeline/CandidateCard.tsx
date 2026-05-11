"use client";

import { Draggable } from "@hello-pangea/dnd";
import { formatDistanceToNow } from "date-fns";
import { Briefcase, MapPin, Sparkles, UserCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
	PIPELINE_STAGE_META,
	type PipelineApplication,
	type PipelineStage,
} from "@/hooks/usePipeline";
import { cn } from "@/lib/utils";

interface CandidateCardProps {
	application: PipelineApplication;
	index: number;
	disabled?: boolean;
}

function getScoreTone(score?: number | null) {
	if (typeof score !== "number") return "bg-slate-100 text-slate-700";
	if (score >= 80) return "bg-emerald-100 text-emerald-700";
	if (score >= 65) return "bg-sky-100 text-sky-700";
	if (score >= 50) return "bg-amber-100 text-amber-700";
	return "bg-rose-100 text-rose-700";
}

function getInitials(name?: string | null) {
	if (!name) return "U";
	return name
		.split(" ")
		.map((part) => part[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);
}

function CandidateCardContent({ application, disabled }: Omit<CandidateCardProps, "index">) {
	const stageMeta = PIPELINE_STAGE_META[application.stage as PipelineStage];
	const appliedLabel = formatDistanceToNow(new Date(application.createdAt), { addSuffix: true });
	const location = application.job?.isRemote
		? "Remote"
		: application.job?.location || "Location TBA";
	const score = typeof application.aiScore === "number" ? `${application.aiScore}/100` : "—";

	return (
		<Card
			className={cn(
				"border-slate-200/80 bg-white/95 shadow-sm transition-transform transition-shadow duration-200",
				"hover:-translate-y-0.5 hover:shadow-lg",
				disabled && "opacity-70"
			)}
		>
			<CardContent className="p-4">
				<div className="flex items-start gap-3">
					<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-slate-900 to-slate-600 text-sm font-semibold text-white shadow-sm">
						{getInitials(application.candidate?.name)}
					</div>

					<div className="min-w-0 flex-1 space-y-3">
						<div className="flex items-start justify-between gap-3">
							<div className="min-w-0">
								<p className="truncate text-sm font-semibold text-slate-900">
									{application.candidate?.name || "Candidate"}
								</p>
								<p className="truncate text-xs font-medium text-slate-500">
									{application.job?.title || "Open role"}
								</p>
							</div>

							<Badge className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", getScoreTone(application.aiScore))}>
								<Sparkles className="mr-1 h-3 w-3" />
								{score}
							</Badge>
						</div>

						<div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
							<span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium", stageMeta.badge)}>
								{stageMeta.label}
							</span>
							<span className="inline-flex items-center gap-1">
								<UserCircle2 className="h-3.5 w-3.5" />
								{appliedLabel}
							</span>
						</div>

						<div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
							<span className="inline-flex items-center gap-1">
								<Briefcase className="h-3.5 w-3.5" />
								{application.job?.title || "Open role"}
							</span>
							<span className="inline-flex items-center gap-1">
								<MapPin className="h-3.5 w-3.5" />
								{location}
							</span>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

export default function CandidateCard({ application, index, disabled = false }: CandidateCardProps) {
	return (
		<Draggable draggableId={application.id} index={index} isDragDisabled={disabled}>
			{(provided, snapshot) => (
				<div
					ref={provided.innerRef}
					{...provided.draggableProps}
					{...provided.dragHandleProps}
					className={cn(snapshot.isDragging && "rotate-1 scale-[1.02]")}
				>
					<CandidateCardContent application={application} disabled={disabled} />
				</div>
			)}
		</Draggable>
	);
}
