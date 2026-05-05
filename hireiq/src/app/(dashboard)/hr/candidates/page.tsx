"use client";

import React, { useEffect, useMemo, useState } from "react";
import ApplicationCard from "@/components/applications/ApplicationCard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format } from "date-fns";
import { Loader2, X, Download, Eye, FileText, User, Mail, Calendar, Badge as BadgeIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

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
      if (!response.ok) throw new Error("Failed to fetch applications");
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
    refreshApplications();
  }, []);

  const jobs = useMemo(() => {
    const map = new Map<string, string>();
    applications.forEach((a) => {
      if (a.job) map.set(a.job.id, a.job.title);
    });
    return [{ id: "all", title: "All jobs" }, ...Array.from(map.entries()).map(([id, title]) => ({ id, title }))];
  }, [applications]);

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      if (jobFilter !== "all" && a.job?.id !== jobFilter) return false;
      if (stageFilter !== "all" && a.stage !== stageFilter) return false;
      if (dateFilter !== "all") {
        const days = dateFilter === "7" ? 7 : dateFilter === "30" ? 30 : 3650;
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        if (new Date(a.createdAt) < cutoff) return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const candidateName = a.candidate?.name?.toLowerCase() || "";
        const candidateEmail = a.candidate?.email?.toLowerCase() || "";
        const jobTitle = a.job?.title?.toLowerCase() || "";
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
      if (!response.ok) throw new Error("Failed to update application");
      await refreshApplications();
      setSelected((prev) => (prev?.id === applicationId ? { ...prev, stage: newStage } : prev));
      toast.success("Application status updated");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update status";
      toast.error(message);
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Candidates</h1>
        <div className="flex gap-2">
          <Button onClick={refreshApplications} disabled={loading} variant="outline">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <Select value={jobFilter} onValueChange={(v) => setJobFilter(v)}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by job" />
            </SelectTrigger>
            <SelectContent>
              {jobs.map((j) => (
                <SelectItem key={j.id} value={j.id}>
                  {j.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={stageFilter} onValueChange={(v) => setStageFilter(v)}>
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

          <Select value={dateFilter} onValueChange={(v) => setDateFilter(v)}>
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
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ml-auto max-w-sm"
          />
        </div>
      </Card>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading && (
          <div className="col-span-full flex items-center justify-center gap-2 py-12">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading applications…</span>
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500">No applications found</div>
        )}
        {!loading &&
          !error &&
          filtered.map((app) => (
            <div key={app.id}>
              <ApplicationCard
                application={{
                  ...app,
                  score: app.aiScore,
                } as any}
                onClick={() => setSelected(app)}
                onViewResume={(url) => {
                  setSelected(app);
                  setShowResumeModal(true);
                }}
              />
            </div>
          ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-40 overflow-hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelected(null)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-xl">
            {/* Header */}
            <div className="border-b bg-gradient-to-r from-blue-50 to-cyan-50 p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 text-white font-bold text-lg">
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

            {/* Content */}
            <div className="overflow-y-auto h-[calc(100%-80px)] p-6 space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
                  <p className="text-xs font-medium text-slate-500 uppercase">Score</p>
                  <p className="mt-2 text-2xl font-bold text-blue-600">
                    {selected.aiScore ? `${selected.aiScore}/100` : "—"}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
                  <p className="text-xs font-medium text-slate-500 uppercase">Applied</p>
                  <p className="mt-2 text-xs font-semibold text-slate-700">
                    {format(new Date(selected.createdAt), "MMM d, yyyy")}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
                  <p className="text-xs font-medium text-slate-500 uppercase">Status</p>
                  <Badge className="mt-2 inline-block" variant={selected.stage === "REJECTED" ? "destructive" : "default"}>
                    {selected.stage}
                  </Badge>
                </div>
              </div>

              {/* Job Details */}
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <BadgeIcon className="h-4 w-4 text-blue-600" />
                  Job Details
                </h3>
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase">Position</p>
                  <p className="mt-1 font-medium text-slate-900">{selected.job?.title}</p>
                </div>
                {selected.job?.location && (
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase">Location</p>
                    <p className="mt-1 text-sm text-slate-700">{selected.job.location}</p>
                  </div>
                )}
              </div>

              {/* Candidate Details */}
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <User className="h-4 w-4 text-blue-600" />
                  Candidate Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase">Name</p>
                    <p className="mt-1 text-sm font-medium text-slate-900">{selected.candidate?.name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase">Email</p>
                    <a href={`mailto:${selected.candidate?.email}`} className="mt-1 text-sm text-blue-600 hover:underline">
                      {selected.candidate?.email}
                    </a>
                  </div>
                </div>
              </div>

              {/* Cover Letter */}
              {selected.coverLetter && (
                <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-600" />
                    Cover Letter
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">{selected.coverLetter}</p>
                </div>
              )}

              {/* Resume */}
              {selected.resumeUrl && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Resume</p>
                        <p className="text-xs text-slate-600">PDF Document</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setShowResumeModal(true)}
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      View Resume
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2"
                    >
                      <a href={selected.resumeUrl} download target="_blank" rel="noreferrer">
                        <Download className="h-4 w-4" />
                        Download
                      </a>
                    </Button>
                  </div>
                </div>
              )}

              {/* Update Status */}
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">Update Application Status</h3>
                <div className="grid grid-cols-2 gap-2">
                  {(["APPLIED", "SCREENING", "INTERVIEW", "OFFER", "HIRED", "REJECTED"] as const).map((stage) => (
                    <Button
                      key={stage}
                      variant={selected.stage === stage ? "default" : "outline"}
                      size="sm"
                      disabled={updating === selected.id}
                      onClick={() => handleStageUpdate(selected.id, stage)}
                      className={selected.stage === stage ? "bg-blue-600 hover:bg-blue-700" : ""}
                    >
                      {updating === selected.id ? (
                        <Loader2 className="h-3 w-3 animate-spin mr-2" />
                      ) : null}
                      {stage === "HIRED" && "✓ "}
                      {stage === "REJECTED" && "✗ "}
                      {stage.charAt(0).toUpperCase() + stage.slice(1).toLowerCase()}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resume Viewer Modal */}
      <Dialog open={showResumeModal} onOpenChange={setShowResumeModal}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Resume - {selected?.candidate?.name}
            </DialogTitle>
          </DialogHeader>
          {selected?.resumeUrl && (
            <div className="relative w-full h-[70vh] border border-slate-200 rounded-lg bg-slate-50 overflow-hidden">
              <iframe
                src={`${selected.resumeUrl}#toolbar=0`}
                className="w-full h-full"
                title="Resume"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}