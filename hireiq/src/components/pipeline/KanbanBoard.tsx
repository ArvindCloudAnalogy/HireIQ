"use client";

import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { AlertCircle, BriefcaseBusiness, CalendarDays, CheckCircle2, Loader2, Users } from "lucide-react";

import KanbanColumn from "@/components/pipeline/KanbanColumn";
import {
	PIPELINE_STAGES,
	type PipelineStage,
	usePipeline,
} from "@/hooks/usePipeline";
import { cn } from "@/lib/utils";

const summaryCards = [
	{ label: "Total Candidates", icon: Users },
	{ label: "In Pipeline", icon: BriefcaseBusiness },
	{ label: "Interviews", icon: CalendarDays },
	{ label: "Offers", icon: CheckCircle2 },
	{ label: "Hired", icon: CheckCircle2 },
];

export default function KanbanBoard() {
	const { groupedApplications, loading, error, stats, updatingId, moveApplication, refresh } = usePipeline();

	const handleDragEnd = (result: DropResult) => {
		const { destination, draggableId, source } = result;

		if (!destination) return;
		if (destination.droppableId === source.droppableId) return;

		const nextStage = destination.droppableId as PipelineStage;
		void moveApplication(draggableId, nextStage);
	};

	const summaryValues = [stats.totalCandidates, stats.inPipeline, stats.interviews, stats.offers, stats.hired];

	return (
		<div className="space-y-6">
			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
				{summaryCards.map((card, index) => {
					const Icon = card.icon;
					return (
						<div
							key={card.label}
							className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm"
						>
							<div className="flex items-start justify-between gap-4">
								<div>
									<p className="text-xs font-medium uppercase tracking-wide text-slate-500">{card.label}</p>
									<p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{summaryValues[index]}</p>
								</div>
								<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
									<Icon className="h-5 w-5" />
								</div>
							</div>
						</div>
					);
				})}
			</div>

			<div className="rounded-[2rem] border border-slate-200/80 bg-white/80 p-4 shadow-[0_32px_80px_-40px_rgba(15,23,42,0.45)] backdrop-blur sm:p-5">
				<div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h2 className="text-2xl font-semibold tracking-tight text-slate-900">Hiring Pipeline</h2>
						<p className="mt-1 text-sm text-slate-500">Track candidates across every recruiting stage</p>
					</div>

					<div className="flex items-center gap-2 text-sm text-slate-500">
						{updatingId && (
							<span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-slate-600 shadow-sm">
								<Loader2 className="h-4 w-4 animate-spin" />
								Saving changes
							</span>
						)}
						<button
							type="button"
							onClick={() => void refresh()}
							className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
						>
							Refresh
						</button>
					</div>
				</div>

				{error && (
					<div className="mb-4 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
						<AlertCircle className="h-5 w-5 shrink-0" />
						<p className="text-sm font-medium">{error}</p>
					</div>
				)}

				{loading ? (
					<div className="flex min-h-112 items-center justify-center rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50/80">
						<div className="flex items-center gap-3 text-slate-500">
							<Loader2 className="h-5 w-5 animate-spin" />
							<span className="text-sm font-medium">Loading pipeline...</span>
						</div>
					</div>
				) : (
					<DragDropContext onDragEnd={handleDragEnd}>
						<div className="grid gap-4 overflow-x-auto pb-2 xl:grid-cols-6">
							{PIPELINE_STAGES.map((stage) => (
								<KanbanColumn
									key={stage}
									stage={stage}
									applications={groupedApplications[stage]}
									disabled={Boolean(updatingId)}
								/>
							))}
						</div>
					</DragDropContext>
				)}
			</div>
		</div>
	);
}
