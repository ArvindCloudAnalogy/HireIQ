"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { Briefcase, MapPin, DollarSign } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import RoleGuard from "@/components/shared/RoleGuard";

export default function CandidateJobsPage() {
	const { data: session } = useSession();

	return (
		<RoleGuard allowedRoles={["CANDIDATE"]}>
			<div className="space-y-6 p-6 md:p-10">
				{/* Header */}
				<div>
					<h1 className="text-3xl font-bold text-slate-900">Browse Jobs</h1>
					<p className="mt-2 text-slate-600">Explore available job opportunities</p>
				</div>

				{/* Jobs Grid */}
				<div className="space-y-4">
					{/* Empty State */}
					<Card>
						<CardContent className="py-12 text-center">
							<Briefcase className="mx-auto mb-4 size-12 text-slate-300" />
							<p className="text-slate-600">No jobs available yet.</p>
							<p className="text-sm text-slate-500">Check back soon for new opportunities!</p>
						</CardContent>
					</Card>
				</div>

				{/* Back to Dashboard */}
				<Button asChild variant="outline">
					<Link href="/candidate">Back to Dashboard</Link>
				</Button>
			</div>
		</RoleGuard>
	);
}
