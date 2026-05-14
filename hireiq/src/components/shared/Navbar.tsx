"use client";

import Link from "next/link";
import { Menu, LogOut, User, Settings } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const navLinks = [
	{ label: "Find Jobs", href: "/jobs" },
	{ label: "Why Choose Us", href: "/why-choose-us" },
	{ label: "About Us", href: "/about" },
	{ label: "Careers", href: "/opportunities" },
];

interface NavbarProps {
	onMenuClick?: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
	const { data: session } = useSession();
	const pathname = usePathname();
	const isDashboardPath =
		pathname === "/hr" ||
		pathname.startsWith("/hr/") ||
		pathname === "/candidate" ||
		pathname.startsWith("/candidate/") ||
		pathname === "/interviewer" ||
		pathname.startsWith("/interviewer/");

	const containerClass = isDashboardPath
		? "flex h-17.5 w-full items-center justify-between gap-3 px-2 sm:px-4 lg:px-8"
		: "mx-auto flex h-17.5 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8";

	// Determine dashboard link based on role
	const getDashboardLink = () => {
		if (!session?.user) return null;

		switch (session.user.role) {
			case "CANDIDATE":
				return "/candidate";
			case "HR_MANAGER":
				return "/hr";
			case "INTERVIEWER":
				return "/interviewer";
			default:
				return null;
		}
	};

	const dashboardLink = getDashboardLink();

	const getProfileLink = () => {
		if (!session?.user) return "/";

		switch (session.user.role) {
			case "CANDIDATE":
				return "/candidate/profile";
			case "HR_MANAGER":
				return "/hr/profile";
			case "INTERVIEWER":
				return "/interviewer/profile";
			default:
				return "/candidate/profile";
		}
	};

	const profileLink = getProfileLink();

	// Get user initials for avatar fallback
	const getUserInitials = () => {
		if (!session?.user?.name) return "U";
		return session.user.name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
			.slice(0, 2);
	};

	// Get user avatar URL
	const getUserAvatarUrl = () => {
		return session?.user?.avatarUrl || session?.user?.image || undefined;
	};

	return (
		<nav className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
			<div className={containerClass}>
				<div className="flex min-w-0 items-center gap-2">
					{session && onMenuClick && (
						<Button
							variant="ghost"
							size="icon"
							onClick={onMenuClick}
							aria-label="Open sidebar"
							className="h-9 w-9 rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50"
						>
							<Menu className="size-5" />
						</Button>
					)}

					<Link
						href="/"
						className="group flex min-w-0 items-center gap-3 rounded-xl px-1 py-1 transition-colors hover:bg-slate-50"
					>
						<Image
							src="/assets/logo_HireIQ.svg"
							alt="HireIQ Logo"
							width={36}
							height={36}
							loading="eager"
							priority
							className="shrink-0"
						/>

						<div className="min-w-0 leading-tight">
							<h1 className="truncate text-lg font-semibold tracking-tight text-slate-900">
								HireIQ
							</h1>
							<p className="hidden text-[11px] font-medium text-slate-500 sm:block">
								Recruitment Platform
							</p>
						</div>
					</Link>
				</div>

				{/* Desktop Links */}
				{!isDashboardPath && (
					<div className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50/80 p-1 lg:flex">
						{navLinks.map((link) => {
							const isActive = pathname === link.href;
							return (
								<Link
									key={link.href}
									href={link.href}
									className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
										isActive
											? "bg-white text-cyan-700 shadow-sm"
											: "text-slate-600 hover:text-cyan-700"
									}`}
								>
									{link.label}
								</Link>
							);
						})}
					</div>
				)}

				{/* Desktop CTA */}
				<div className="flex shrink-0 items-center gap-2 sm:gap-3">
					{!session ? (
						<>
							<Button
								variant="ghost"
								asChild
								className="rounded-lg px-4 text-slate-700 hover:text-cyan-700 font-bold"
							>
								<Link href="/login">Sign in</Link>
							</Button>
							<Button asChild className="rounded-lg bg-cyan-600 px-4 text-white hover:bg-cyan-700">
								<Link href="/signup">Get Started</Link>
							</Button>
						</>
					) : (
						<>
							{dashboardLink && (
								<Button
									variant="ghost"
									asChild
									size="sm"
									className="hidden rounded-lg border border-slate-200 bg-white px-3 text-slate-700 shadow-sm hover:border-cyan-200 hover:bg-cyan-50/50 hover:text-cyan-700 sm:inline-flex"
								>
									<Link href={dashboardLink}>Dashboard</Link>
								</Button>
							)}

							{/* Profile Dropdown */}
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button
										variant="ghost"
										className="relative h-10 w-10 rounded-full border border-slate-200 p-0 shadow-sm hover:bg-slate-100"
									>
										<Avatar className="h-10 w-10">
											<AvatarImage
												src={getUserAvatarUrl()}
												alt={session.user.name || "User"}
											/>
											<AvatarFallback className="bg-cyan-600 text-white font-semibold text-sm">
												{getUserInitials()}
											</AvatarFallback>
										</Avatar>
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent
									align="end"
									className="w-60 rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
								>
									{/* Profile Info */}
									<div className="flex flex-col gap-3 rounded-lg px-3 py-4">
										<div className="flex items-center gap-3">
											<Avatar className="h-10 w-10">
												<AvatarImage
													src={getUserAvatarUrl()}
													alt={session.user.name || "User"}
												/>
												<AvatarFallback className="bg-cyan-600 text-white font-semibold">
													{getUserInitials()}
												</AvatarFallback>
											</Avatar>
											<div className="flex flex-col min-w-0">
												<p className="text-sm font-semibold text-slate-900 truncate">
													{session.user.name || "User"}
												</p>
												<p className="text-xs text-slate-600 truncate">{session.user.email}</p>
											</div>
										</div>
									</div>
									<DropdownMenuSeparator className="my-1" />

									{/* Menu Items */}
									<DropdownMenuItem asChild>
										<Link href={profileLink} className="cursor-pointer rounded-md">
											<User className="mr-3 h-4 w-4 text-slate-600" />
											<span>View Profile</span>
										</Link>
									</DropdownMenuItem>

									<DropdownMenuItem asChild>
										<Link href={profileLink} className="cursor-pointer rounded-md">
											<Settings className="mr-3 h-4 w-4 text-slate-600" />
											<span>Edit Profile</span>
										</Link>
									</DropdownMenuItem>

									<DropdownMenuSeparator className="my-2" />

									{/* Logout */}
									<DropdownMenuItem
										onClick={() => signOut({ callbackUrl: "/" })}
										className="cursor-pointer rounded-md text-red-600 hover:bg-red-50 focus:bg-red-50"
									>
										<LogOut className="mr-3 h-4 w-4" />
										<span>Logout</span>
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						</>
					)}
				</div>

				{/* Mobile Menu */}
				{!onMenuClick && (
					<Sheet>
						<SheetTrigger asChild>
							<Button
								variant="ghost"
								size="icon"
								className="h-9 w-9 rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm lg:hidden"
							>
								<Menu className="size-5" />
							</Button>
						</SheetTrigger>

						<SheetContent side="right" className="w-80 border-l border-slate-200 bg-white pt-8">
							<div className="flex flex-col gap-6">
								<div className="flex items-center gap-3 px-1">
									<Image
										src="/assets/logo_HireIQ.svg"
										alt="HireIQ Logo"
										width={30}
										height={30}
									/>
									<div className="leading-tight">
										<p className="text-sm font-semibold text-slate-900">HireIQ</p>
										<p className="text-xs text-slate-500">Navigation</p>
									</div>
								</div>

								{!isDashboardPath && (
									<div className="flex flex-col gap-4">
										<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
											Explore
										</p>
										{navLinks.map((link) => {
											const isActive = pathname === link.href;
											return (
												<Link
													key={link.href}
													href={link.href}
													className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
														isActive
															? "bg-cyan-50 text-cyan-700"
															: "text-slate-700 hover:bg-slate-50 hover:text-cyan-700"
													}`}
												>
													{link.label}
												</Link>
											);
										})}
									</div>
								)}

								<div className="flex flex-col gap-3 border-t border-slate-200 pt-6">
									{session ? (
										<>
											{dashboardLink && (
												<Button asChild className="w-full rounded-lg bg-cyan-600 hover:bg-cyan-700">
													<Link href={dashboardLink}>Go to Dashboard</Link>
												</Button>
											)}
											<Button
												variant="outline"
												onClick={() => signOut({ callbackUrl: "/" })}
												className="w-full rounded-lg text-red-600 hover:text-red-700"
											>
												Logout
											</Button>
										</>
									) : (
										<>
											<Button variant="outline" asChild className="w-full rounded-lg">
												<Link href="/login">Login</Link>
											</Button>
											<Button asChild className="w-full rounded-lg bg-cyan-600 text-white hover:bg-cyan-700">
												<Link href="/signup">Get Started</Link>
											</Button>
										</>
									)}
								</div>
							</div>
						</SheetContent>
					</Sheet>
				)}
			</div>
		</nav>
	);
}
