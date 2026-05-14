"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface RoleGuardProps {
	children: React.ReactNode;
	allowedRoles: string[];
}

export default function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
	const { data: session, status } = useSession();
	const router = useRouter();
	const userRole = session?.user?.role;
	const isAuthorized = status !== "loading" && !!session && !!userRole && allowedRoles.includes(userRole);

	useEffect(() => {
		if (status === "loading") return;

		if (!session) {
			router.replace("/login");
			return;
		}

		const userRole = session.user?.role;
		if (!userRole || !allowedRoles.includes(userRole)) {
			const roleRoutes: Record<string, string> = {
				CANDIDATE: "/candidate",
				HR_MANAGER: "/hr",
				INTERVIEWER: "/interviewer",
			};
			router.replace(roleRoutes[userRole] || "/login");
			return;
		}
	}, [allowedRoles, router, session, status]);

	if (status === "loading") {
		return (
			<div className="flex min-h-screen items-center justify-center">
				<div className="text-center">
					<div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600" />
					<p className="mt-4 text-slate-600">Loading...</p>
				</div>
			</div>
		);
	}

	if (!isAuthorized) {
		return null;
	}

	return <>{children}</>;
}
