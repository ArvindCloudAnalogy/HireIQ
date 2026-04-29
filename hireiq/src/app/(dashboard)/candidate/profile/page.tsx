"use client";

import RoleGuard from "@/components/shared/RoleGuard";
import ProfileEditor from "@/components/profile/ProfileEditor";

export default function CandidateProfilePage() {
    return (
        <RoleGuard allowedRoles={["CANDIDATE"]}>
            <ProfileEditor />
        </RoleGuard>
    );
}
