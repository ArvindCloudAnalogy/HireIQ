"use client";
import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function FeedbackForm({ interviewId, onSubmitted }: { interviewId: string; onSubmitted?: (data: Record<string, unknown>) => void }) {
  const router = useRouter();
  const [rating, setRating] = useState<number | undefined>(undefined);
  const [feedback, setFeedback] = useState("");
  const [recommendation, setRecommendation] = useState<boolean | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!interviewId) {
      toast.error("Interview id is missing");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`/api/interviews/${interviewId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback, rating, recommendation }),
      });

      const json = (await res.json()) as Record<string, unknown>;
      if (!res.ok) throw new Error((json?.error as string) || 'Failed to submit feedback');

      toast.success('Feedback submitted');
      onSubmitted?.(json);
      router.push(`/interviewer/feedback/${interviewId}/submitted`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(message ?? 'Failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Rating</label>
        <div className="flex gap-1">
          {[1,2,3,4,5].map((n) => (
            <button type="button" key={n} onClick={() => setRating(n)} className={`px-2 py-1 rounded ${rating===n? 'bg-primary text-white' : 'bg-muted'}`}>{n}</button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Feedback</label>
        <textarea className="w-full rounded-md border px-2 py-1" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      </div>

      <div>
        <label className="block text-sm font-medium">Recommendation</label>
        <div className="flex gap-2">
          <button type="button" onClick={() => setRecommendation(true)} className={`px-2 py-1 rounded ${recommendation===true? 'bg-primary text-white' : 'bg-muted'}`}>Hire</button>
          <button type="button" onClick={() => setRecommendation(false)} className={`px-2 py-1 rounded ${recommendation===false? 'bg-destructive text-white' : 'bg-muted'}`}>Do not hire</button>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading || !interviewId}>{loading ? 'Submitting...' : 'Submit Feedback'}</Button>
      </div>
    </form>
  );
}
