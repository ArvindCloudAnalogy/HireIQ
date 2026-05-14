import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import RoleGuard from "@/components/shared/RoleGuard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function FeedbackSubmittedPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <RoleGuard allowedRoles={["INTERVIEWER"]}>
      <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="items-center text-center">
            <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="size-7" />
            </div>
            <CardTitle className="text-xl">Feedback submitted</CardTitle>
            <CardDescription>
              Your interview feedback has been saved successfully.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button asChild>
              <Link href="/interviewer/interviews">View Interviews</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/interviewer/feedback/${id}`}>Edit Feedback</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </RoleGuard>
  );
}
