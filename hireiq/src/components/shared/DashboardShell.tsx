"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import Navbar from "@/components/shared/Navbar";
import Sidebar from "@/components/shared/Sidebar";

export default function DashboardShell({ children }: { children: ReactNode }) {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const router = useRouter();
	const pathname = usePathname();


	useEffect(() => {
		const handlePageShow = (ev: PageTransitionEvent) => {
			try {
				const nav = performance.getEntriesByType("navigation")[0] as
					| PerformanceNavigationTiming
					| undefined;
				const isBackForward = nav?.type === "back_forward";

				if (ev?.persisted || isBackForward) {
					// Soft refresh current route to re-run server data fetching
					router.replace(pathname);
				}
			} catch (err) {
				// best-effort: ignore errors; log for debugging
				console.warn(err);
			}
		};

		window.addEventListener("pageshow", handlePageShow);
		return () => window.removeEventListener("pageshow", handlePageShow);
	}, [router, pathname]);

	return (
		<div className="min-h-screen bg-slate-50">
			<Navbar onMenuClick={() => setIsSidebarOpen((isOpen) => !isOpen)} />
			<Sidebar isOpen={isSidebarOpen} onOpenChange={setIsSidebarOpen} />

			<main className="flex-1 overflow-auto">
				{children}
			</main>
		</div>
	);
}
