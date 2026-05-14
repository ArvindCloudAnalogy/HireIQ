"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft, Calendar, Loader2, MapPin, Users } from "lucide-react";
import { useSession } from "next-auth/react";

import RoleGuard from "@/components/shared/RoleGuard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useJob } from "@/hooks/useJobs";

export default function CandidateJobDetailPage() {
  const params = useParams();
  const jobId = params.id as string;
  const { data: session } = useSession();
  const { job, loading, error } = useJob(jobId);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    if (!session?.user) {
      return;
    }

    const fetchApplicationStatus = async () => {
      try {
        const response = await fetch("/api/applications");
        if (!response.ok) {
          return;
        }

        const applications = await response.json();
        setHasApplied(applications.some((application: { job: { id: string } }) => application.job.id === jobId));
      } catch (error) {
        console.error("Failed to fetch application status:", error);
      }
    };

    void fetchApplicationStatus();
  }, [jobId, session?.user]);

  const actionLabel = useMemo(() => {
    if (!job?.isActive) {
      return "Application Closed";
    }

    if (hasApplied) {
      return "Applied";
    }

    return "Apply Now";
  }, [hasApplied, job?.isActive]);

  return (
    <RoleGuard allowedRoles={["CANDIDATE"]}>
      <div className="min-h-screen bg-linear-to-b from-slate-50 to-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <Link href="/candidate/jobs">
            <Button variant="outline" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Jobs
            </Button>
          </Link>

          {loading ? (
            <Card className="flex min-h-96 items-center justify-center">
              <div className="text-center">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-slate-400" />
                <p className="mt-4 text-slate-600">Loading job details...</p>
              </div>
            </Card>
          ) : error || !job ? (
            <Card className="p-12 text-center">
              <p className="text-lg text-red-600">{error || "Job not found"}</p>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8">
                <div className="flex flex-col gap-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <h1 className="text-3xl font-bold text-slate-900">{job.title}</h1>
                      <p className="text-slate-600">Posted by {job.postedBy.name}</p>
                    </div>
                    <Badge variant={job.isActive ? "default" : "secondary"}>
                      {job.isActive ? "Open" : "Closed"}
                    </Badge>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <MapPin className="h-4 w-4" />
                        <span>Location</span>
                      </div>
                      <p className="mt-2 font-medium text-slate-900">
                        {job.isRemote ? "Remote" : job.location || "Location TBA"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Users className="h-4 w-4" />
                        <span>Applicants</span>
                      </div>
                      <p className="mt-2 font-medium text-slate-900">{job._count?.applications ?? 0}</p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Calendar className="h-4 w-4" />
                        <span>Posted</span>
                      </div>
                      <p className="mt-2 font-medium text-slate-900">
                        {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h2 className="mb-3 text-lg font-semibold text-slate-900">Required Skills</h2>
                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill) => (
                        <Badge key={skill} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-6">
                    <div>
                      <h2 className="mb-3 text-lg font-semibold text-slate-900">Description</h2>
                      <p className="whitespace-pre-wrap text-slate-700">{job.description}</p>
                    </div>

                    <div>
                      <h2 className="mb-3 text-lg font-semibold text-slate-900">Requirements</h2>
                      <p className="whitespace-pre-wrap text-slate-700">{job.requirements}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                    {job.isActive && !hasApplied ? (
                      <Link href={`/candidate/apply/${job.id}`} className="sm:flex-1">
                        <Button className="w-full">{actionLabel}</Button>
                      </Link>
                    ) : (
                      <Button className="sm:flex-1 w-full" disabled>
                        {actionLabel}
                      </Button>
                    )}
                    <Link href="/candidate/jobs" className="sm:flex-1">
                      <Button variant="outline" className="w-full">
                        Browse More Jobs
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </RoleGuard>
  );
}