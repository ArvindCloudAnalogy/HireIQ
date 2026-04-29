"use client";

import RoleGuard from "@/components/shared/RoleGuard";
import ProfileEditor from "@/components/profile/ProfileEditor";

export default function HRProfilePage() {
    return (
        <RoleGuard allowedRoles={["HR_MANAGER"]}>
            <ProfileEditor />
        </RoleGuard>
    );
}
