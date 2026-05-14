"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { JobData } from "@/hooks/useJobs";

const jobFormSchema = z.object({
	title: z.string().min(1, "Title is required").max(200),
	description: z.string().min(10, "Description must be at least 10 characters").max(5000),
	requirements: z.string().min(10, "Requirements must be at least 10 characters").max(2000),
	skills: z.array(z.string()).min(1, "At least one skill is required"),
	location: z.string().optional(),
	salaryMin: z.number().positive("Salary must be positive").optional().nullable(),
	salaryMax: z.number().positive("Salary must be positive").optional().nullable(),
	isRemote: z.boolean().optional(),
	applicationDeadline: z.string().optional().nullable(),
});

type JobFormData = z.infer<typeof jobFormSchema>;

interface JobFormProps {
	job?: JobData;
	onSubmit?: (job: JobData) => void;
}

export default function JobForm({ job, onSubmit }: JobFormProps) {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [skillInput, setSkillInput] = useState("");
	const [skillsState, setSkillsState] = useState<string[]>(job?.skills || []);
	const skills: string[] = skillsState;
	const {
		register,
		handleSubmit,
		setValue,
		formState: { errors },
	} = useForm<JobFormData>({
		resolver: zodResolver(jobFormSchema),
		defaultValues: {
			title: job?.title || "",
			description: job?.description || "",
			requirements: job?.requirements || "",
			skills: job?.skills || [],
			location: job?.location || "",
			salaryMin: job?.salaryMin || null,
			salaryMax: job?.salaryMax || null,
			isRemote: job?.isRemote || false,
			applicationDeadline: job?.applicationDeadline || null,
		},
	});

	const addSkill = () => {
		if (skillInput.trim()) {
			const newSkills = [...skillsState, skillInput.trim()];
			setValue("skills", newSkills);
			setSkillsState(newSkills);
			setSkillInput("");
		}
	};

	const removeSkill = (index: number) => {
		const newSkills = skillsState.filter((_, i) => i !== index);
		setValue("skills", newSkills);
		setSkillsState(newSkills);
	};

	const onSubmitForm = async (data: JobFormData) => {
		try {
			setLoading(true);

			// Validate salary range
			if (data.salaryMin && data.salaryMax && data.salaryMin > data.salaryMax) {
				toast.error("Minimum salary cannot be greater than maximum salary");
				return;
			}

			// Format the data for API submission
			const submitData = {
				...data,
				// Convert datetime-local to ISO 8601 if provided
				applicationDeadline: data.applicationDeadline
					? new Date(data.applicationDeadline).toISOString()
					: null,
				// Ensure null values are properly handled
				salaryMin: data.salaryMin || null,
				salaryMax: data.salaryMax || null,
			};

			const url = job ? `/api/jobs/${job.id}` : "/api/jobs";
			const method = job ? "PUT" : "POST";

			const response = await fetch(url, {
				method,
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(submitData),
			});

			if (!response.ok) {
				const error = await response.json();
				console.error("API error response:", error);
				throw new Error(error.error || error.message || `Failed to ${job ? "update" : "create"} job`);
			}

			const result = await response.json();
			toast.success(`Job ${job ? "updated" : "created"} successfully`);

			if (onSubmit) {
				onSubmit(result);
			} else {
				router.push("/hr/jobs");
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : "An error occurred";
			toast.error(message);
			console.error("Form submission error:", error);
		} finally {
			setLoading(false);
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>{job ? "Edit Job" : "Create New Job"}</CardTitle>
				<CardDescription>
					{job ? "Update job details" : "Post a new job opening"}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
					{/* Title */}
					<div className="space-y-2">
						<Label htmlFor="title">Job Title *</Label>
						<Input
							id="title"
							placeholder="e.g., Senior React Developer"
							{...register("title")}
						/>
						{errors.title && (
							<p className="text-sm text-red-500">{errors.title.message}</p>
						)}
					</div>

					{/* Description */}
					<div className="space-y-2">
						<Label htmlFor="description">Job Description *</Label>
						<Textarea
							id="description"
							placeholder="Describe the job position, responsibilities, and what makes this role unique..."
							rows={5}
							{...register("description")}
						/>
						{errors.description && (
							<p className="text-sm text-red-500">{errors.description.message}</p>
						)}
					</div>

					{/* Requirements */}
					<div className="space-y-2">
						<Label htmlFor="requirements">Requirements *</Label>
						<Textarea
							id="requirements"
							placeholder="List required qualifications, experience, education, etc..."
							rows={4}
							{...register("requirements")}
						/>
						{errors.requirements && (
							<p className="text-sm text-red-500">{errors.requirements.message}</p>
						)}
					</div>

					{/* Skills */}
					<div className="space-y-2">
						<Label htmlFor="skills">Required Skills *</Label>
						<div className="flex gap-2">
							<Input
								id="skills"
								placeholder="Add a skill (e.g., React, TypeScript)"
								value={skillInput}
								onChange={(e) => setSkillInput(e.target.value)}
								onKeyPress={(e) => {
									if (e.key === "Enter") {
										e.preventDefault();
										addSkill();
									}
								}}
							/>
							<Button
								type="button"
								onClick={addSkill}
								disabled={!skillInput.trim()}
								variant="outline"
							>
								Add
							</Button>
						</div>
						{skills.length > 0 && (
							<div className="flex flex-wrap gap-2">
								{skills.map((skill, index) => (
									<div
										key={index}
										className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-sm"
									>
										<span>{skill}</span>
										<button
											type="button"
											onClick={() => removeSkill(index)}
											className="text-blue-600 hover:text-blue-800"
										>
											<X className="h-4 w-4" />
										</button>
									</div>
								))}
							</div>
						)}
						{errors.skills && (
							<p className="text-sm text-red-500">{errors.skills.message}</p>
						)}
					</div>

					{/* Location & Remote */}
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div className="space-y-2">
							<Label htmlFor="location">Location</Label>
							<Input
								id="location"
								placeholder="e.g., New York, Remote, Hybrid"
								{...register("location")}
							/>
							{errors.location && (
								<p className="text-sm text-red-500">{errors.location.message}</p>
							)}
						</div>

						<div className="space-y-2">
							<div className="flex items-center space-x-2">
								<input
									type="checkbox"
									id="isRemote"
									{...register("isRemote")}
									className="h-4 w-4"
								/>
								<Label htmlFor="isRemote" className="font-normal">
									Remote Position
								</Label>
							</div>
						</div>
					</div>

					{/* Salary Range */}
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						<div className="space-y-2">
							<Label htmlFor="salaryMin">Minimum Salary ($)</Label>
							<Input
								id="salaryMin"
								type="number"
								placeholder="e.g., 60000"
								{...register("salaryMin", { valueAsNumber: true })}
							/>
							{errors.salaryMin && (
								<p className="text-sm text-red-500">{errors.salaryMin.message}</p>
							)}
						</div>

						<div className="space-y-2">
							<Label htmlFor="salaryMax">Maximum Salary ($)</Label>
							<Input
								id="salaryMax"
								type="number"
								placeholder="e.g., 120000"
								{...register("salaryMax", { valueAsNumber: true })}
							/>
							{errors.salaryMax && (
								<p className="text-sm text-red-500">{errors.salaryMax.message}</p>
							)}
						</div>
					</div>

					{/* Deadline */}
					<div className="space-y-2">
						<Label htmlFor="applicationDeadline">Application Deadline</Label>
						<Input
							id="applicationDeadline"
							type="datetime-local"
							{...register("applicationDeadline")}
						/>
						{errors.applicationDeadline && (
							<p className="text-sm text-red-500">{errors.applicationDeadline.message}</p>
						)}
					</div>

					{/* Actions */}
					<div className="flex gap-4">
						<Button
							type="submit"
							disabled={loading}
							className="flex-1"
						>
							{loading ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									{job ? "Updating..." : "Creating..."}
								</>
							) : (
								job ? "Update Job" : "Create Job"
							)}
						</Button>
						<Button
							type="button"
							variant="outline"
							onClick={() => router.back()}
						>
							Cancel
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
