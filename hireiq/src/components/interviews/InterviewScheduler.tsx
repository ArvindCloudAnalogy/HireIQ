"use client";
import * as React from "react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type Interviewer = { id: string; name?: string | null; email?: string | null };

export default function InterviewScheduler({ applicationId, onScheduled, initialInterviewers }: { applicationId: string; onScheduled?: (data: Record<string, unknown>) => void; initialInterviewers?: Interviewer[] }) {
  const [interviewerId, setInterviewerId] = useState<string | undefined>(undefined);
  const [scheduledAt, setScheduledAt] = useState<string>("");
  const [mode, setMode] = useState<string>("ONLINE");
  const [notes, setNotes] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [interviewers, setInterviewers] = useState<Interviewer[]>(initialInterviewers ?? []);

  useEffect(() => {
    if (initialInterviewers && initialInterviewers.length) return;

    // fetch interviewers helper
    fetch('/api/interviews?listInterviewers=1')
      .then((r) => r.json())
      .then((d) => setInterviewers(d.data ?? []))
      .catch(() => setInterviewers([]));
  }, [initialInterviewers]);

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!applicationId || !interviewerId || !scheduledAt) {
      toast.error('Please fill interviewer and datetime');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, interviewerId, scheduledAt: new Date(scheduledAt).toISOString(), mode, notes }),
      });

      const json = (await res.json()) as Record<string, unknown>;
      if (!res.ok) throw new Error((json?.error as string) || 'Failed to schedule');

      toast.success('Interview scheduled');
      onScheduled?.(json);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(message ?? 'Failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium">Interviewer</label>
          <select className="h-8 w-full rounded-lg border px-2" value={interviewerId ?? ""} onChange={(e) => setInterviewerId(e.target.value)}>
            <option value="">Select</option>
            {interviewers.map((iv) => (
              <option key={iv.id} value={iv.id}>{iv.name ?? iv.email ?? iv.id}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Date & time</label>
          <Input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium">Mode</label>
          <select className="h-8 w-full rounded-lg border px-2" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="ONLINE">Online</option>
            <option value="ONSITE">Onsite</option>
            <option value="PHONE">Phone</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Notes</label>
          <textarea className="w-full rounded-md border px-2 py-1" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={loading}>{loading ? 'Scheduling...' : 'Schedule Interview'}</Button>
        </div>
      </form>
    </div>
  );
}
