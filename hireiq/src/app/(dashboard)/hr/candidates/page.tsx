"use client";

import React, { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Badge as BadgeIcon, FileText, Loader2, User, X } from "lucide-react";
import { toast } from "sonner";

import ApplicationCard from "@/components/applications/ApplicationCard";
import RoleGuard from "@/components/shared/RoleGuard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Stage = "APPLIED" | "SCREENING" | "INTERVIEW" | "OFFER" | "HIRED" | "REJECTED";

interface Application {
  id: string;
  createdAt: string;
  stage: Stage;
  aiScore?: number | null;
  resumeUrl?: string | null;
  candidate?: { id: string; name?: string | null; email?: string | null } | null;
  job?: { id: string; title: string; location?: string | null; isRemote?: boolean } | null;
  coverLetter?: string | null;
}

export default function HRCandidatesPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [jobFilter, setJobFilter] = useState<string>("all");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selected, setSelected] = useState<Application | null>(null);
  const [showResumeModal, setShowResumeModal] = useState(false);

  const refreshApplications = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/applications");
      if (!response.ok) {
        throw new Error("Failed to fetch applications");
      }

      const data = await response.json();
      setApplications(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load applications";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshApplications();
  }, []);

  const jobs = useMemo(() => {
    const map = new Map<string, string>();

    applications.forEach((application) => {
      if (application.job) {
        map.set(application.job.id, application.job.title);
      }
    });

    return [{ id: "all", title: "All jobs" }, ...Array.from(map.entries()).map(([id, title]) => ({ id, title }))];
  }, [applications]);

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      if (jobFilter !== "all" && application.job?.id !== jobFilter) return false;
      if (stageFilter !== "all" && application.stage !== stageFilter) return false;

      if (dateFilter !== "all") {
        const days = dateFilter === "7" ? 7 : dateFilter === "30" ? 30 : 365;
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        if (new Date(application.createdAt) < cutoff) return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const candidateName = application.candidate?.name?.toLowerCase() ?? "";
        const candidateEmail = application.candidate?.email?.toLowerCase() ?? "";
        const jobTitle = application.job?.title?.toLowerCase() ?? "";

        if (!candidateName.includes(query) && !candidateEmail.includes(query) && !jobTitle.includes(query)) {
          return false;
        }
      }

      return true;
    });
  }, [applications, jobFilter, stageFilter, dateFilter, searchQuery]);

  const handleStageUpdate = async (applicationId: string, newStage: Stage) => {
    setUpdating(applicationId);

    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: newStage }),
      });

      if (!response.ok) {
        throw new Error("Failed to update application");
      }

      await refreshApplications();
      setSelected((previous) => (previous?.id === applicationId ? { ...previous, stage: newStage } : previous));
      toast.success("Application status updated");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update status";
      toast.error(message);
    } finally {
      setUpdating(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["HR_MANAGER"]}>
      <div className="mx-auto max-w-7xl py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Candidates</h1>
          <Button onClick={refreshApplications} disabled={loading} variant="outline">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
          </Button>
        </div>

        <Card className="mb-6 p-4">
          <div className="flex flex-wrap items-center gap-4">
            <Select value={jobFilter} onValueChange={setJobFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by job" />
              </SelectTrigger>
              <SelectContent>
                {jobs.map((job) => (
                  <SelectItem key={job.id} value={job.id}>
                    {job.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All stages</SelectItem>
                <SelectItem value="APPLIED">Applied</SelectItem>
                <SelectItem value="SCREENING">Screening</SelectItem>
                <SelectItem value="INTERVIEW">Interview</SelectItem>
                <SelectItem value="OFFER">Offer</SelectItem>
                <SelectItem value="HIRED">Hired</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Date applied" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any time</SelectItem>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>

            <Input
              placeholder="Search candidate or job"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="ml-auto max-w-sm"
            />
          </div>
        </Card>

        {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading && (
            <div className="col-span-full flex items-center justify-center gap-2 py-12">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Loading applications...</span>
            </div>
          )}

          {!loading && !error && filteredApplications.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500">No applications found</div>
          )}

          {!loading &&
            !error &&
            filteredApplications.map((application) => {
              if (!application.job) {
                return null;
              }

              return (
                <div key={application.id}>
                  <ApplicationCard
                    application={{
                      ...application,
                      job: {
                        ...application.job,
                        location: application.job.location ?? null,
                        isRemote: application.job.isRemote ?? false,
                      },
                      score: application.aiScore,
                    }}
                    onClick={() => setSelected(application)}
                    onViewResume={() => {
                      setSelected(application);
                      setShowResumeModal(true);
                    }}
                  />
                </div>
              );
            })}
        </div>

        {selected && (
          <div className="fixed inset-0 z-40 overflow-hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setSelected(null)} />
            <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-xl">
              <div className="border-b bg-linear-to-r from-blue-50 to-cyan-50 p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-cyan-500 text-lg font-bold text-white">
                      {selected.candidate?.name?.charAt(0)?.toUpperCase() || "C"}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">{selected.candidate?.name || "Candidate"}</h2>
                      <p className="text-sm text-slate-600">{selected.candidate?.email}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <div className="h-[calc(100%-80px)] space-y-6 overflow-y-auto p-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
                    <p className="text-xs font-medium uppercase text-slate-500">Score</p>
                    <p className="mt-2 text-2xl font-bold text-blue-600">{selected.aiScore ? `${selected.aiScore}/100` : "—"}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
                    <p className="text-xs font-medium uppercase text-slate-500">Applied</p>
                    <p className="mt-2 text-xs font-semibold text-slate-700">{format(new Date(selected.createdAt), "MMM d, yyyy")}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
                    <p className="text-xs font-medium uppercase text-slate-500">Status</p>
                    <Badge className="mt-2 inline-block" variant={selected.stage === "REJECTED" ? "destructive" : "default"}>
                      {selected.stage}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <BadgeIcon className="h-4 w-4 text-blue-600" /> Job Details
                  </h3>
                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">Position</p>
                    <p className="mt-1 font-medium text-slate-900">{selected.job?.title}</p>
                  </div>
                  {selected.job?.location && (
                    <div>
                      <p className="text-xs font-medium uppercase text-slate-500">Location</p>
                      <p className="mt-1 text-sm text-slate-700">{selected.job.location}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <User className="h-4 w-4 text-blue-600" /> Candidate Information
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium uppercase text-slate-500">Name</p>
                      <p className="mt-1 text-sm font-medium text-slate-900">{selected.candidate?.name}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase text-slate-500">Email</p>
                      <a href={`mailto:${selected.candidate?.email ?? ""}`} className="mt-1 text-sm text-blue-600 hover:underline">
                        {selected.candidate?.email}
                      </a>
                    </div>
                  </div>
                </div>

                {selected.coverLetter && (
                  <div className="rounded-lg border bg-slate-50 p-4">
                    <h4 className="text-sm font-medium">Cover letter</h4>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{selected.coverLetter}</p>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Select value={selected.stage} onValueChange={(value) => handleStageUpdate(selected.id, value as Stage)}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="APPLIED">Applied</SelectItem>
                      <SelectItem value="SCREENING">Screening</SelectItem>
                      <SelectItem value="INTERVIEW">Interview</SelectItem>
                      <SelectItem value="OFFER">Offer</SelectItem>
                      <SelectItem value="HIRED">Hired</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button onClick={() => handleStageUpdate(selected.id, selected.stage)} disabled={updating === selected.id}>
                    {updating === selected.id ? "Updating..." : "Save"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <Dialog open={showResumeModal} onOpenChange={setShowResumeModal}>
          <DialogContent className="max-h-[90vh] max-w-4xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Resume - {selected?.candidate?.name}
              </DialogTitle>
            </DialogHeader>

            {selected?.resumeUrl && (
              <div className="relative h-[70vh] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                <iframe src={`${selected.resumeUrl}#toolbar=0`} className="h-full w-full" title="Resume" />
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </RoleGuard>
  );
}