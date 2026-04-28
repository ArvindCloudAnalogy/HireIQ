"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { User, Mail, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface CandidateProfile {
	name: string;
	email: string;
	avatarUrl?: string;
}

export default function CandidateProfilePage() {
	const { data: session } = useSession();
	const router = useRouter();

	const [profile, setProfile] = useState<CandidateProfile | null>(null);
	const [loading, setLoading] = useState(true);
	const [updating, setUpdating] = useState(false);
	const [formData, setFormData] = useState<CandidateProfile>({
		name: "",
		email: "",
	});

	useEffect(() => {
		if (!session) {
			router.push("/login");
			return;
		}

		fetchProfile();
	}, [session]);

	const fetchProfile = async () => {
		try {
			const response = await fetch("/api/profile");
			if (!response.ok) {
				console.error("Failed to fetch profile:", response.status);
				setLoading(false);
				return;
			}
			const contentType = response.headers.get("content-type");
			if (!contentType?.includes("application/json")) {
				console.error("Invalid response type:", contentType);
				setLoading(false);
				return;
			}
			const data = await response.json();
			setProfile(data);
			setFormData({
				name: data.name,
				email: data.email,
				avatarUrl: data.avatarUrl,
			});
		} catch (error) {
			console.error("Failed to fetch profile:", error);
			toast.error("Failed to load profile");
		} finally {
			setLoading(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		setUpdating(true);

		try {
			const response = await fetch("/api/profile", {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(formData),
			});

			if (!response.ok) throw new Error("Failed to update profile");

			toast.success("Profile updated successfully");
		} catch (error) {
			toast.error("Failed to update profile");
		} finally {
			setUpdating(false);
		}
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Loader2 className="animate-spin" size={40} />
			</div>
		);
	}

	if (!profile) {
		return (
			<div className="text-center py-12">
				<p className="text-slate-500">Failed to load profile</p>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
			<div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
				{/* Header */}
				<div className="mb-8">
					<h1 className="text-3xl font-bold text-slate-900">Your Profile</h1>
					<p className="mt-2 text-slate-600">Manage your profile information</p>
				</div>

				{/* Profile Form */}
				<Card>
					<CardHeader>
						<CardTitle>Profile Information</CardTitle>
						<CardDescription>Update your personal information</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit} className="space-y-6">
							{/* Name */}
							<div>
								<Label htmlFor="name" className="mb-2 block">
									Full Name
								</Label>
								<div className="flex items-center gap-2">
									<User size={20} className="text-slate-400" />
									<Input
										id="name"
										value={formData.name}
										onChange={(e) => setFormData({ ...formData, name: e.target.value })}
										className="flex-1"
										disabled
									/>
								</div>
								<p className="mt-1 text-xs text-slate-500">Contact HR to update your name</p>
							</div>

							{/* Email */}
							<div>
								<Label htmlFor="email" className="mb-2 block">
									Email
								</Label>
								<div className="flex items-center gap-2">
									<Mail size={20} className="text-slate-400" />
									<Input
										id="email"
										type="email"
										value={formData.email}
										onChange={(e) => setFormData({ ...formData, email: e.target.value })}
										className="flex-1"
										disabled
									/>
								</div>
								<p className="mt-1 text-xs text-slate-500">Your email cannot be changed</p>
							</div>

							{/* Submit Button */}
							<div className="flex gap-3">
								<Button
									type="submit"
									disabled={updating}
									className="flex-1"
								>
									{updating ? (
										<>
											<Loader2 className="mr-2 animate-spin" size={16} />
											Saving...
										</>
									) : (
										"Save Changes"
									)}
								</Button>
								<Button
									type="button"
									variant="outline"
									onClick={fetchProfile}
									className="flex-1"
								>
									Reset
								</Button>
							</div>
						</form>
					</CardContent>
				</Card>

				{/* Additional Info */}
				<div className="mt-8 grid gap-4 md:grid-cols-2">
					<Card>
						<CardHeader>
							<CardTitle className="text-base">Account Status</CardTitle>
						</CardHeader>
						<CardContent>
							<p className="text-sm text-slate-600">Active</p>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="text-base">Account Type</CardTitle>
						</CardHeader>
						<CardContent>
							<p className="text-sm text-slate-600">Candidate</p>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
