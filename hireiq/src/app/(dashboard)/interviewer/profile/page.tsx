"use client";

import RoleGuard from "@/components/shared/RoleGuard";
import ProfileEditor from "@/components/profile/ProfileEditor";

export default function InterviewerProfilePage() {
    return (
        <RoleGuard allowedRoles={["INTERVIEWER"]}>
            <ProfileEditor />
        </RoleGuard>
    );
}
