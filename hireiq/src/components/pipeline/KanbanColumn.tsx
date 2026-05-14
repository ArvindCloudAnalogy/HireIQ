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
		<div className="flex w-[320px] shrink-0 flex-col overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white/95 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.38)] backdrop-blur xl:w-85">
			<div className={cn("h-1.5", stageMeta.accent)} />

			<div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3.5">
				<div className="space-y-1">
					<div className="flex items-center gap-2">
						<h3 className="text-[15px] font-semibold tracking-tight text-slate-950">{stageMeta.label}</h3>
						<span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", stageMeta.softAccent)}>
							{applications.length}
						</span>
					</div>
					<p className="max-w-52 text-[13px] leading-5 text-slate-500">{stageMeta.empty}</p>
				</div>

				<button
					type="button"
					className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:text-slate-900"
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
							"flex min-h-124 flex-1 flex-col gap-3 bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.03),transparent_30%)] p-3 transition-colors",
							snapshot.isDraggingOver && "bg-slate-100/80"
						)}
					>
						{applications.length === 0 ? (
							<div className="flex min-h-44 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/80 px-4 text-center text-[13px] font-medium text-slate-400 shadow-inner">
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
