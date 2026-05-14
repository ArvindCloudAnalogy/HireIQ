"use client";

import { Droppable } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";

import CandidateCard from "@/components/pipeline/CandidateCard";
import {
	PIPELINE_STAGE_META,
	type PipelineApplication,
	type PipelineStage,
} from "@/hooks/usePipeline";
import { cn } from "@/lib/utils";

interface KanbanColumnProps {
	stage: PipelineStage;
	applications: PipelineApplication[];
	disabled?: boolean;
}

export default function KanbanColumn({ stage, applications, disabled = false }: KanbanColumnProps) {
	const stageMeta = PIPELINE_STAGE_META[stage];

	return (
		<div className="flex min-w-[18rem] max-w-[18rem] flex-1 flex-col rounded-3xl border border-slate-200/80 bg-slate-50/70 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.35)] backdrop-blur">
			<div className={cn("h-1 rounded-t-3xl", stageMeta.accent)} />

			<div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-4">
				<div>
					<div className="flex items-center gap-2">
						<h3 className="text-sm font-semibold tracking-wide text-slate-900">{stageMeta.label}</h3>
						<span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", stageMeta.softAccent)}>
							{applications.length}
						</span>
					</div>
					<p className="mt-1 text-xs text-slate-500">{stageMeta.empty}</p>
				</div>

				<button
					type="button"
					className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:bg-slate-100 hover:text-slate-900"
					aria-label={`Add candidate to ${stageMeta.label}`}
				>
					<Plus className="h-4 w-4" />
				</button>
			</div>

			<Droppable droppableId={stage} isDropDisabled={disabled}>
				{(provided, snapshot) => (
					<div
						ref={provided.innerRef}
						{...provided.droppableProps}
						className={cn(
							"flex min-h-[34rem] flex-1 flex-col gap-3 p-3 transition-colors",
							snapshot.isDraggingOver && "bg-slate-100/80"
						)}
					>
						{applications.length === 0 ? (
							<div className="flex min-h-[10rem] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/70 px-4 text-center text-sm text-slate-400">
								Drop candidates here
							</div>
						) : (
							applications.map((application, index) => (
								<CandidateCard
									key={application.id}
									application={application}
									index={index}
									disabled={disabled}
								/>
							))
						)}

						{provided.placeholder}
					</div>
				)}
			</Droppable>
		</div>
	);
}
