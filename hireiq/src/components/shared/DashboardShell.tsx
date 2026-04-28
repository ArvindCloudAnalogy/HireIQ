"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import Navbar from "@/components/shared/Navbar";
import Sidebar from "@/components/shared/Sidebar";

export default function DashboardShell({ children }: { children: ReactNode }) {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
