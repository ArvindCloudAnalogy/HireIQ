"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Mail, Loader2, Upload, User } from "lucide-react";
import { useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useHistoryRestore } from "@/hooks/useHistoryRestore";

interface ProfileData {
    name: string;
    email: string;
    avatarUrl?: string;
}

export default function ProfileEditor() {
    const { update } = useSession();
    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [formData, setFormData] = useState<ProfileData>({ name: "", email: "" });
    const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
    const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);

    const fetchProfile = useCallback(async () => {
        try {
            const response = await fetch("/api/profile");
            if (!response.ok) {
                setLoading(false);
                return;
            }
            const data = await response.json();
            setProfile(data);
            setFormData({ name: data.name, email: data.email, avatarUrl: data.avatarUrl });
        } catch (err) {
            console.error(err);
            toast.error("Failed to load profile");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const run = async () => {
            await fetchProfile();
        };

        void run();
    }, [fetchProfile]);

    useHistoryRestore(() => {
        void fetchProfile();
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setUpdating(true);
        try {
            const response = await fetch("/api/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (!response.ok) throw new Error("Failed to update profile");
            await update({
                user: {
                    name: formData.name,
                    email: formData.email,
                    avatarUrl: formData.avatarUrl ?? null,
                },
            });
            toast.success("Profile updated successfully");
        } catch (err) {
            console.error(err);
            toast.error("Failed to update profile");
        } finally {
            setUpdating(false);
        }
    };

    const handleAvatarUpload = async () => {
        if (!selectedAvatar) {
            toast.error("Select an image first");
            return;
        }

        setUploadingAvatar(true);

        try {
            const body = new FormData();
            body.append("file", selectedAvatar);

            const response = await fetch("/api/profile/avatar", {
                method: "POST",
                body,
            });

            if (!response.ok) {
                const payload = await response.json().catch(() => ({}));
                throw new Error(payload?.error || "Failed to upload profile image");
            }

            const data = await response.json();
            const avatarUrl = data?.user?.avatarUrl;

            if (typeof avatarUrl === "string") {
                setFormData((prev) => ({ ...prev, avatarUrl }));
                setProfile((prev) => (prev ? { ...prev, avatarUrl } : prev));
                await update({
                    user: {
                        avatarUrl,
                        image: avatarUrl,
                        name: formData.name,
                        email: formData.email,
                    },
                });
            }

            setSelectedAvatar(null);
            toast.success("Profile image updated");
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to upload profile image";
            toast.error(message);
        } finally {
            setUploadingAvatar(false);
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
        <div className="min-h-screen bg-linear-to-b from-slate-50 to-white">
            <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">Your Profile</h1>
                    <p className="mt-2 text-slate-600">Manage your profile information</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Profile Information</CardTitle>
                        <CardDescription>Update your personal information</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-6 rounded-lg border border-slate-200 p-4">
                            <Label htmlFor="avatar" className="mb-2 block">Profile Image</Label>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                <div className="h-20 w-20 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                                    {formData.avatarUrl ? (
                                        <Image
                                            src={formData.avatarUrl}
                                            alt="Profile avatar"
                                            width={80}
                                            height={80}
                                            loading="eager"
                                            priority
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-slate-400">
                                            <User size={28} />
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 space-y-2">
                                    <Input
                                        id="avatar"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp,image/gif"
                                        onChange={(e) => setSelectedAvatar(e.target.files?.[0] ?? null)}
                                    />
                                    <Button
                                        type="button"
                                        onClick={handleAvatarUpload}
                                        disabled={!selectedAvatar || uploadingAvatar}
                                        variant="secondary"
                                    >
                                        {uploadingAvatar ? (
                                            <>
                                                <Loader2 className="mr-2 animate-spin" size={16} />
                                                Uploading...
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="mr-2" size={16} />
                                                Upload Image
                                            </>
                                        )}
                                    </Button>
                                    <p className="text-xs text-slate-500">Max 5MB. JPG, PNG, WEBP, GIF.</p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <Label htmlFor="name" className="mb-2 block">Full Name</Label>
                                <div className="flex items-center gap-2">
                                    <User size={20} className="text-slate-400" />
                                    <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="flex-1" />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="email" className="mb-2 block">Email</Label>
                                <div className="flex items-center gap-2">
                                    <Mail size={20} className="text-slate-400" />
                                    <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="flex-1" disabled />
                                </div>
                                <p className="mt-1 text-xs text-slate-500">Your email cannot be changed</p>
                            </div>

                            <div className="flex gap-3">
                                <Button type="submit" disabled={updating} className="flex-1">
                                    {updating ? (
                                        <>
                                            <Loader2 className="mr-2 animate-spin" size={16} />
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Changes"
                                    )}
                                </Button>
                                <Button type="button" variant="outline" onClick={fetchProfile} className="flex-1">Reset</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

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
                            <p className="text-sm text-slate-600">{profile.email.endsWith("@hr.com") ? "HR Manager" : "User"}</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Change Password</CardTitle>
                            <CardDescription>Set a new password for your account</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={async (e) => {
                                    e.preventDefault();

                                    if (!passwordForm.newPassword) {
                                        toast.error("Enter a new password to change it");
                                        return;
                                    }

                                    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
                                        toast.error("New passwords do not match");
                                        return;
                                    }

                                    setUpdating(true);

                                    try {
                                        const payload: { currentPassword?: string; newPassword: string } = {
                                            newPassword: passwordForm.newPassword,
                                        };
                                        if (passwordForm.currentPassword) payload.currentPassword = passwordForm.currentPassword;

                                        const response = await fetch("/api/profile", {
                                            method: "PUT",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify(payload),
                                        });

                                        if (!response.ok) {
                                            const err = await response.json().catch(() => ({}));
                                            throw new Error(err?.error || "Failed to change password");
                                        }

                                        toast.success("Password changed");
                                        setPasswordForm({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
                                    } catch (err) {
                                        const message = err instanceof Error ? err.message : "Failed to change password";
                                        toast.error(message);
                                    } finally {
                                        setUpdating(false);
                                    }
                                }}
                                className="space-y-4"
                            >
                                <div>
                                    <Label htmlFor="currentPassword" className="mb-2 block">Current Password</Label>
                                    <Input id="currentPassword" type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} />
                                </div>

                                <div>
                                    <Label htmlFor="newPassword" className="mb-2 block">New Password</Label>
                                    <Input id="newPassword" type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
                                </div>

                                <div>
                                    <Label htmlFor="confirmNewPassword" className="mb-2 block">Confirm New Password</Label>
                                    <Input id="confirmNewPassword" type="password" value={passwordForm.confirmNewPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmNewPassword: e.target.value })} />
                                </div>

                                <div className="flex gap-3">
                                    <Button type="submit" disabled={updating} className="flex-1">
                                        {updating ? (
                                            <>
                                                <Loader2 className="mr-2 animate-spin" size={16} />
                                                Updating...
                                            </>
                                        ) : (
                                            "Change Password"
                                        )}
                                    </Button>
                                    <Button type="button" variant="outline" onClick={() => setPasswordForm({ currentPassword: "", newPassword: "", confirmNewPassword: "" })} className="flex-1">Reset</Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
