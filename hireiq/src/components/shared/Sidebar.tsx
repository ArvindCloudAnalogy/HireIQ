"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import {
	Briefcase,
	Users,
	FileText,
	LayoutGrid,
	Settings,
	Menu,
	ClipboardList,
	Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavItem {
	icon: React.ReactNode;
	label: string;
	href: string;
}

interface SidebarProps {
	isOpen: boolean;
	onOpenChange: (isOpen: boolean) => void;
}

export default function Sidebar({ isOpen, onOpenChange }: SidebarProps) {
	const { data: session } = useSession();

	// Define navigation items based on user role
	const getNavItems = (): NavItem[] => {
		switch (session?.user.role) {
			case "HR_MANAGER":
				return [
					{ icon: <LayoutGrid className="size-5" />, label: "Dashboard", href: "/hr" },
					{ icon: <Briefcase className="size-5" />, label: "Jobs", href: "/hr/jobs" },
					{ icon: <Users className="size-5" />, label: "Candidates", href: "/hr/candidates" },
					{
						icon: <ClipboardList className="size-5" />,
						label: "Pipeline",
						href: "/hr/pipeline",
					},
					{ icon: <Settings className="size-5" />, label: "Settings", href: "/hr/settings" },
				];
			case "INTERVIEWER":
				return [
					{ icon: <LayoutGrid className="size-5" />, label: "Dashboard", href: "/interviewer" },
					{ icon: <Calendar className="size-5" />, label: "Interviews", href: "/interviewer/interviews" },
					{ icon: <FileText className="size-5" />, label: "Feedback", href: "/interviewer/feedback" },
					{ icon: <Settings className="size-5" />, label: "Settings", href: "/interviewer/settings" },
				];
			case "CANDIDATE":
				return [
					{ icon: <LayoutGrid className="size-5" />, label: "Dashboard", href: "/candidate" },
					{ icon: <Briefcase className="size-5" />, label: "Jobs", href: "/candidate/jobs" },
					{
						icon: <FileText className="size-5" />,
						label: "Applications",
						href: "/candidate/applications",
					},
					{ icon: <Calendar className="size-5" />, label: "Interviews", href: "/candidate/interviews" },
					{ icon: <Settings className="size-5" />, label: "Profile", href: "/candidate/profile" },
				];
			default:
				return [];
		}
	};

	const navItems = getNavItems();

	return (
		<>
			{/* Sidebar */}
			<aside
				className={cn(
					"fixed left-0 top-20 z-40 h-[calc(100vh-5rem)] w-64 border-r bg-slate-50 shadow-xl transition-transform duration-300",
					isOpen ? "translate-x-0" : "-translate-x-full"
				)}
				aria-hidden={!isOpen}
			>
				<div className="flex justify-end px-3 pt-3">
					
				</div>
				<nav className="flex flex-col gap-2 p-4">
					{navItems.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							onClick={() => onOpenChange(false)}
						>
							<Button
								variant="ghost"
								className="w-full justify-start gap-3 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
							>
								{item.icon}
								<span className="text-sm font-medium">{item.label}</span>
							</Button>
						</Link>
					))}
				</nav>
			</aside>

			{/* Mobile Overlay */}
			{isOpen && (
				<div
					className="fixed inset-0 top-20 z-30 bg-black/40"
					onClick={() => onOpenChange(false)}
				/>
			)}
		</>
	);
}
