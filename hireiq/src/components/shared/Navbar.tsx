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
		<nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-lg">
			<div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
				<div className="flex min-w-0 items-center gap-3">
					{session && onMenuClick && (
						<Button
							variant="ghost"
							size="icon"
							onClick={onMenuClick}
							aria-label="Open sidebar"
						>
							<Menu className="size-5" />
						</Button>
					)}

					{/* Logo */}
					<Link href="/" className="flex min-w-0 items-center gap-2 hover:opacity-80 transition">
					<Image
						src="/assets/logo_HireIQ.svg"
						alt="HireIQ Logo"
						width={40}
						height={40}
							loading="eager"
							priority
						className="shrink-0"
					/>

						<div className="min-w-0 leading-tight">
							<h1 className="truncate text-xl font-bold text-slate-900">HireIQ</h1>
							<p className="hidden text-[10px] text-slate-500 sm:block">
								Recruitment
							</p>
						</div>
					</Link>
				</div>

				{/* Desktop Links */}
				{!isDashboardPath && (
					<div className="hidden items-center gap-1 text-m font-medium text-slate-900 lg:flex">
						{navLinks.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								className="px-4 py-2 rounded-lg transition hover:text-cyan-800 hover:bg-slate-100"
							>
								{link.label}
							</Link>
						))}
					</div>
				)}

				{/* Desktop CTA */}
				<div className="hidden shrink-0 items-center gap-3 sm:flex">
					{!session ? (
						<>
							<Button variant="secondary" asChild>
								<Link href="/login">Login</Link>
							</Button>
							<Button asChild>
								<Link href="/signup">Get Started</Link>
							</Button>
						</>
					) : (
						<>
							{dashboardLink && (
								<Button variant="ghost" asChild size="sm">
									<Link href={dashboardLink}>Dashboard</Link>
								</Button>
							)}

							{/* Profile Dropdown */}
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button
										variant="ghost"
										className="relative h-10 w-10 rounded-full p-0"
									>
										<Avatar className="h-10 w-10">
											<AvatarImage
												src={getUserAvatarUrl()}
												alt={session.user.name || "User"}
											/>
											<AvatarFallback className="bg-primary text-primary-foreground font-semibold">
												{getUserInitials()}
											</AvatarFallback>
										</Avatar>
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="w-56">
									{/* Profile Info */}
									<div className="flex flex-col gap-2 px-2 py-3">
										<div className="flex items-center gap-3">
											<Avatar className="h-12 w-12">
												<AvatarImage
													src={getUserAvatarUrl()}
													alt={session.user.name || "User"}
												/>
												<AvatarFallback className="bg-primary text-primary-foreground font-semibold">
													{getUserInitials()}
												</AvatarFallback>
											</Avatar>
											<div className="flex flex-col">
												<p className="text-sm font-semibold text-foreground">
													{session.user.name || "User"}
												</p>
												<p className="text-xs text-muted-foreground">{session.user.email}</p>
											</div>
										</div>
									</div>

									<DropdownMenuSeparator />

									{/* Menu Items */}
									<DropdownMenuItem asChild>
										<Link href="/candidate/profile" className="cursor-pointer">
											<User className="mr-2 h-4 w-4" />
											<span>View Profile</span>
										</Link>
									</DropdownMenuItem>

									<DropdownMenuItem asChild>
										<Link href="/candidate/profile" className="cursor-pointer">
											<Settings className="mr-2 h-4 w-4" />
											<span>Edit Profile</span>
										</Link>
									</DropdownMenuItem>

									<DropdownMenuSeparator />

									{/* Logout */}
									<DropdownMenuItem
										onClick={() => signOut({ callbackUrl: "/" })}
										className="cursor-pointer px-4 py-2 rounded-lg text-(--palette-pink) transition-all duration-200 ease-in-out
										 hover:bg-(--palette-pink)
										hover:text-black hover:shadow-md focus:outline-none focus:ring-2 
										focus:ring-(--palette-pink)/40 focus:bg-(--palette-yellow)
										 focus:text-black active:scale-95"
									>
										<LogOut className="mr-2 h-4 w-4" />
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
							<Button variant="ghost" size="icon" className="lg:hidden">
								<Menu className="size-5" />
							</Button>
						</SheetTrigger>

						<SheetContent side="right" className="w-72">
							<div className="mt-8 flex flex-col gap-6 text-sm">
								{!isDashboardPath &&
									navLinks.map((link) => (
										<Link key={link.href} href={link.href}>
											{link.label}
										</Link>
									))}

								<div className="mt-4 flex flex-col gap-3">
									{session ? (
										<>
											{dashboardLink && (
												<Button asChild>
													<Link href={dashboardLink}>Dashboard</Link>
												</Button>
											)}
											<Button
												variant="destructive"
												onClick={() => signOut({ callbackUrl: "/" })}
											>
												Logout
											</Button>
										</>
									) : (
										<>
											<Button variant="outline" asChild>
												<Link href="/login">Login</Link>
											</Button>
											<Button asChild>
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
