"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { Calendar, FileText, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import RoleGuard from "@/components/shared/RoleGuard";

export default function InterviewerDashboard() {
	const { data: session } = useSession();

	return (
		<RoleGuard allowedRoles={["INTERVIEWER"]}>
			<div className="space-y-8 p-6 md:p-10">
				{/* Header */}
				<div>
					<h1 className="text-3xl font-bold text-slate-900">
						Welcome back, {session?.user?.name}! 👋
					</h1>
					<p className="mt-2 text-slate-600">
						Review scheduled interviews and provide feedback on candidates
					</p>
				</div>

				{/* Quick Stats */}
				<div className="grid gap-4 md:grid-cols-3">
					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">Upcoming Interviews</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">0</p>
								</div>
								<Calendar className="size-12 text-blue-500 opacity-20" />
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">Feedback Submitted</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">0</p>
								</div>
								<FileText className="size-12 text-green-500 opacity-20" />
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="pt-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="text-sm text-slate-600">Candidates Interviewed</p>
									<p className="mt-2 text-3xl font-bold text-slate-900">0</p>
								</div>
								<TrendingUp className="size-12 text-purple-500 opacity-20" />
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Quick Actions */}
				<div className="grid gap-6 md:grid-cols-2">
					<Card>
						<CardHeader>
							<CardTitle>View Scheduled Interviews</CardTitle>
							<CardDescription>See your upcoming interview schedule</CardDescription>
						</CardHeader>
						<CardContent>
							<Button asChild className="w-full">
								<Link href="/interviewer/interviews">View Interviews</Link>
							</Button>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Submit Feedback</CardTitle>
							<CardDescription>Provide feedback on completed interviews</CardDescription>
						</CardHeader>
						<CardContent>
							<Button asChild variant="outline" className="w-full">
								<Link href="/interviewer/feedback">Submit Feedback</Link>
							</Button>
						</CardContent>
					</Card>
				</div>

				{/* Recent Activity */}
				<Card>
					<CardHeader>
						<CardTitle>Your Schedule</CardTitle>
						<CardDescription>Upcoming interviews and activities</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="flex items-center justify-between border-l-2 border-slate-200 py-2 pl-4">
								<div>
									<p className="font-medium text-slate-900">No scheduled interviews</p>
									<p className="text-sm text-slate-500">You&apos;ll be notified when interviews are scheduled</p>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</RoleGuard>
	);
}
