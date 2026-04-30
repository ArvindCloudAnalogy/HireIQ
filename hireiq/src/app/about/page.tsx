import Link from "next/link";
import {
	ArrowRight,
	BarChart3,
	BriefcaseBusiness,
	CheckCircle2,
	Clock3,
	HeartHandshake,
	Lightbulb,
	ShieldCheck,
	Sparkles,
	Target,
	Users,
} from "lucide-react";

import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function AboutPage() {
	const stats = [
		{ value: "3x", label: "faster candidate shortlisting" },
		{ value: "24/7", label: "application visibility" },
		{ value: "1", label: "shared hiring workspace" },
		{ value: "100%", label: "role-based workflows" },
	];

	const values = [
		{
			icon: Target,
			title: "Signal over noise",
			description:
				"We help teams focus on the candidates, skills, and decisions that actually move hiring forward.",
		},
		{
			icon: HeartHandshake,
			title: "Candidate respect",
			description:
				"Clear status updates, simple applications, and thoughtful communication make the process feel human.",
		},
		{
			icon: ShieldCheck,
			title: "Trust by design",
			description:
				"Role-aware access and secure profile handling keep sensitive hiring data in the right hands.",
		},
		{
			icon: Lightbulb,
			title: "Practical innovation",
			description:
				"We use automation where it reduces busywork, while keeping people in control of important decisions.",
		},
	];

	const workflow = [
		{
			step: "01",
			title: "Publish better roles",
			description:
				"HR teams can create structured jobs with requirements, skills, salary ranges, and location details.",
		},
		{
			step: "02",
			title: "Guide applicants",
			description:
				"Candidates discover open positions, upload resumes, and track applications from one place.",
		},
		{
			step: "03",
			title: "Coordinate decisions",
			description:
				"Recruiters and interviewers work through feedback, interviews, and status changes without losing context.",
		},
	];

	const audiences = [
		{
			icon: BriefcaseBusiness,
			title: "For hiring teams",
			items: [
				"Create and manage job openings",
				"Review applications with consistent context",
				"Move candidates through a clear pipeline",
				"Coordinate interviews and feedback",
			],
		},
		{
			icon: Users,
			title: "For candidates",
			items: [
				"Browse available jobs",
				"Build a reusable profile",
				"Upload resumes securely",
				"Track application progress",
			],
		},
	];

	return (
		<div className="min-h-screen bg-white">
			<Navbar />

			<main>
				<section className="px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
					<div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
						<div className="space-y-8">
							<div className="space-y-5">
								<div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-2 text-sm font-medium text-cyan-700">
									<Sparkles className="size-4" />
									Smarter recruitment operations
								</div>
								<h1 className="max-w-4xl text-4xl font-bold leading-tight text-slate-950 sm:text-5xl lg:text-6xl">
									About{" "}
									<span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-600 to-blue-600">
										HireIQ
									</span>
								</h1>
								<p className="max-w-2xl text-lg leading-8 text-slate-600">
									HireIQ brings candidates, HR managers, and interviewers into
									one focused hiring workspace. It is built to reduce manual
									follow-ups, make application progress visible, and help teams
									hire with more confidence.
								</p>
							</div>

							<div className="flex flex-col gap-3 sm:flex-row">
								<Button asChild size="lg">
									<Link href="/jobs">
										Explore Jobs
										<ArrowRight className="ml-2 size-4" />
									</Link>
								</Button>
								<Button asChild size="lg" variant="outline">
									<Link href="/why-choose-us">Why Choose HireIQ</Link>
								</Button>
							</div>
						</div>

						<div className="rounded-lg border border-slate-200 bg-slate-50 p-6 shadow-sm">
							<div className="mb-6 flex items-center justify-between">
								<div>
									<p className="text-sm font-medium text-slate-500">
										Hiring overview
									</p>
									<h2 className="text-2xl font-bold text-slate-950">
										From opening to offer
									</h2>
								</div>
								<div className="rounded-lg bg-cyan-100 p-3 text-cyan-700">
									<BarChart3 className="size-6" />
								</div>
							</div>

							<div className="space-y-4">
								{[
									"Job posted",
									"Applications received",
									"Interviews scheduled",
									"Feedback collected",
								].map((item, index) => (
									<div
										key={item}
										className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4"
									>
										<div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-sm font-bold text-white">
											{index + 1}
										</div>
										<div className="min-w-0 flex-1">
											<p className="font-semibold text-slate-900">{item}</p>
											<div className="mt-2 h-2 rounded-full bg-slate-100">
												<div
													className="h-2 rounded-full bg-cyan-500"
													style={{ width: `${95 - index * 16}%` }}
												/>
											</div>
										</div>
									</div>
								))}
							</div>
						</div>
					</div>
				</section>

				<section className="border-y border-slate-200 bg-slate-50 px-5 py-12 sm:px-6 lg:px-8">
					<div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{stats.map((stat) => (
							<div key={stat.label} className="text-center sm:text-left">
								<div className="text-4xl font-bold text-cyan-600">
									{stat.value}
								</div>
								<p className="mt-2 text-sm font-medium text-slate-600">
									{stat.label}
								</p>
							</div>
						))}
					</div>
				</section>

				<section className="px-5 py-20 sm:px-6 lg:px-8">
					<div className="mx-auto max-w-7xl">
						<div className="mb-12 max-w-3xl">
							<h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">
								Why we built HireIQ
							</h2>
							<p className="mt-4 text-lg leading-8 text-slate-600">
								Hiring often breaks down in the handoffs: a role gets posted,
								resumes arrive, interview feedback lives in different places,
								and candidates wait without context. HireIQ gives every role a
								clear path and every user the tools they need for their part of
								the process.
							</p>
						</div>

						<div className="grid gap-6 md:grid-cols-2">
							{audiences.map((audience) => {
								const Icon = audience.icon;
								return (
									<Card
										key={audience.title}
										className="border-slate-200 transition-all hover:border-cyan-300 hover:shadow-lg"
									>
										<CardContent className="p-6 sm:p-8">
											<Icon className="mb-5 size-10 text-cyan-600" />
											<h3 className="text-xl font-bold text-slate-950">
												{audience.title}
											</h3>
											<ul className="mt-5 space-y-3">
												{audience.items.map((item) => (
													<li key={item} className="flex items-start gap-3">
														<CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" />
														<span className="text-slate-700">{item}</span>
													</li>
												))}
											</ul>
										</CardContent>
									</Card>
								);
							})}
						</div>
					</div>
				</section>

				<section className="bg-slate-50 px-5 py-20 sm:px-6 lg:px-8">
					<div className="mx-auto max-w-7xl">
						<div className="mb-12 text-center">
							<h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">
								Our principles
							</h2>
							<p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
								The product is shaped around clarity, accountability, and a
								better experience for everyone involved in hiring.
							</p>
						</div>

						<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
							{values.map((value) => {
								const Icon = value.icon;
								return (
									<Card
										key={value.title}
										className="border-slate-200 transition-all hover:border-cyan-300 hover:shadow-lg"
									>
										<CardContent className="p-6">
											<Icon className="mb-4 size-9 text-cyan-600" />
											<h3 className="font-bold text-slate-950">{value.title}</h3>
											<p className="mt-3 text-sm leading-6 text-slate-600">
												{value.description}
											</p>
										</CardContent>
									</Card>
								);
							})}
						</div>
					</div>
				</section>

				<section className="px-5 py-20 sm:px-6 lg:px-8">
					<div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
						<div>
							<div className="mb-4 inline-flex rounded-lg bg-orange-100 p-3 text-orange-700">
								<Clock3 className="size-6" />
							</div>
							<h2 className="text-3xl font-bold text-slate-950 sm:text-4xl">
								A hiring flow that stays organized
							</h2>
							<p className="mt-4 text-lg leading-8 text-slate-600">
								HireIQ connects the practical steps of recruitment so teams can
								move quickly without guessing what happened last.
							</p>
						</div>

						<div className="space-y-5">
							{workflow.map((item) => (
								<div
									key={item.step}
									className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
								>
									<div className="flex flex-col gap-4 sm:flex-row">
										<div className="text-2xl font-bold text-cyan-600">
											{item.step}
										</div>
										<div>
											<h3 className="text-xl font-bold text-slate-950">
												{item.title}
											</h3>
											<p className="mt-2 leading-7 text-slate-600">
												{item.description}
											</p>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				</section>

				<section className="px-5 pb-20 sm:px-6 lg:px-8">
					<div className="mx-auto max-w-4xl rounded-lg bg-linear-to-r from-cyan-600 to-blue-600 p-8 text-center text-white sm:p-12">
						<h2 className="text-3xl font-bold sm:text-4xl">
							Ready to make hiring clearer?
						</h2>
						<p className="mx-auto mt-4 max-w-2xl text-lg text-cyan-50">
							Browse open roles, create your profile, or sign in to keep your
							recruitment work moving.
						</p>
						<div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
							<Button
								asChild
								size="lg"
								variant="outline"
								className="rounded-xl border-white px-6 font-semibold text-cyan-700 backdrop-blur-sm transition-all duration-200 hover:bg-black hover:text-cyan-100 hover:shadow-lg active:scale-95"
							>
								<Link href="/jobs">Browse Jobs</Link>
							</Button>

							<Button
								asChild
								size="lg"
								variant="outline"
								className="rounded-xl border-white px-6 font-semibold text-cyan-700 backdrop-blur-sm transition-all duration-200 hover:bg-black hover:text-cyan-100 hover:shadow-lg active:scale-95"
							>
								<Link href="/signup">Get Started</Link>
							</Button>
						</div>
					</div>
				</section>
			</main>
		</div>
	);
}
