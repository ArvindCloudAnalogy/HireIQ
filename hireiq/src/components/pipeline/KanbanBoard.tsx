"use client";

import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { AlertCircle, BriefcaseBusiness, CalendarDays, CheckCircle2, Loader2, Users } from "lucide-react";

import KanbanColumn from "@/components/pipeline/KanbanColumn";
import {
	PIPELINE_STAGES,
	type PipelineStage,
	usePipeline,
} from "@/hooks/usePipeline";

const summaryCards = [ 
	{ label: "Total Candidates", icon: Users, tone: "from-sky-500/15 to-sky-500/5 text-sky-700" },
	{ label: "In Pipeline", icon: BriefcaseBusiness, tone: "from-violet-500/15 to-violet-500/5 text-violet-700" },
	{ label: "Interviews", icon: CalendarDays, tone: "from-amber-500/15 to-amber-500/5 text-amber-700" },
	{ label: "Offers", icon: CheckCircle2, tone: "from-orange-500/15 to-orange-500/5 text-orange-700" },
	{ label: "Hired", icon: CheckCircle2, tone: "from-emerald-500/15 to-emerald-500/5 text-emerald-700" },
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
		<div className="space-y-5">
			<div className="flex flex-col gap-4 border-b border-slate-200/80 px-1 pb-5 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-2">
					<div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 shadow-sm">
						Recruitment workspace
					</div>
					<div>
						<h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Hiring Pipeline</h2>
						<p className="mt-2 max-w-2xl text-sm text-slate-500 sm:text-base">
							Track candidates across every recruiting stage and move them with drag-and-drop.
						</p>
					</div>
				</div>

				<div className="flex items-center gap-2 text-sm text-slate-500">
					{updatingId && (
						<span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-slate-600 shadow-sm">
							<Loader2 className="h-4 w-4 animate-spin" />
							Saving changes
						</span>
					)}
					<button
						type="button"
						onClick={() => void refresh()}
						className="rounded-full border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
					>
						Refresh
					</button>
				</div>
			</div>

			<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
				{summaryCards.map((card, index) => {
					const Icon = card.icon;
					return (
						<div
							key={card.label}
							className="group overflow-hidden rounded-[1.35rem] border border-slate-200/80 bg-white/90 shadow-[0_16px_40px_-26px_rgba(15,23,42,0.35)] transition-transform hover:-translate-y-0.5"
						>
							<div className={`h-1.5 bg-linear-to-r ${card.tone}`} />
							<div className="flex items-start justify-between gap-4 p-4">
								<div>
									<p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">{card.label}</p>
									<p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{summaryValues[index]}</p>
								</div>
								<div className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br ${card.tone} ring-1 ring-black/5`}>
									<Icon className="h-5 w-5" />
								</div>
							</div>
						</div>
					);
				})}
			</div>

			<div className="rounded-[1.75rem] border border-slate-200/80 bg-linear-to-b from-white/95 to-slate-50/80 p-3 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.45)] backdrop-blur sm:p-4">
				{error && (
					<div className="mb-4 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
						<AlertCircle className="h-5 w-5 shrink-0" />
						<p className="text-sm font-medium">{error}</p>
					</div>
				)}

				{loading ? (
					<div className="flex min-h-112 items-center justify-center rounded-[1.5rem] border border-dashed border-slate-200 bg-white/70">
						<div className="flex items-center gap-3 text-slate-500">
							<Loader2 className="h-5 w-5 animate-spin" />
							<span className="text-sm font-medium">Loading pipeline...</span>
						</div>
					</div>
				) : (
					<DragDropContext onDragEnd={handleDragEnd}>
						<div className="overflow-x-auto pb-2">
							<div className="flex min-w-max gap-4 pr-2">
							{PIPELINE_STAGES.map((stage) => (
								<KanbanColumn
									key={stage}
									stage={stage}
									applications={groupedApplications[stage]}
									disabled={Boolean(updatingId)}
								/>
							))}
							</div>
						</div>
					</DragDropContext>
				)}
			</div>
		</div>
	);
}
