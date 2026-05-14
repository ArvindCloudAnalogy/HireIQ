"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { FileText, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

interface ResumeUploaderProps {
	value: File | null;
	onChange: (file: File | null) => void;
	disabled?: boolean;
	parsing?: boolean;
	parsedData?: { skills?: string[]; score?: number | null } | null;
}

function validateResumeFile(file: File) {
	if (file.type !== "application/pdf") {
		return "Only PDF files are supported.";
	}

	if (file.size > MAX_FILE_SIZE) {
		return "Resume file must be 5MB or less.";
	}

	return null;
}

export function ResumeUploader({ value, onChange, disabled = false, parsing = false, parsedData = null }: ResumeUploaderProps) {
	const inputRef = useRef<HTMLInputElement | null>(null);
	const [isDragging, setIsDragging] = useState(false);
	const previewUrl = useMemo(() => (value ? URL.createObjectURL(value) : ""), [value]);

	useEffect(() => {
		return () => {
			if (previewUrl) {
				URL.revokeObjectURL(previewUrl);
			}
		};
	}, [previewUrl]);






	const selectFile = (file: File) => {
		const validationError = validateResumeFile(file);

		if (validationError) {
			toast.error(validationError);
			return;
		}

		onChange(file);
		if (inputRef.current) {
			inputRef.current.value = "";
		}
	};

	const handleInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];

		if (!file) {
			return;
		}

		selectFile(file);
	};

	const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
		event.preventDefault();
		setIsDragging(false);

		const file = event.dataTransfer.files?.[0];

		if (!file) {
			return;
		}

		selectFile(file);
	};

	return (
		<div className="space-y-2">
			<div className="flex items-center justify-between">
				<label className="text-sm font-medium text-slate-900">Resume/CV *</label>
				<p className="text-xs text-slate-500">PDF only, max 5MB</p>
			</div>

			<div
				role="button"
				tabIndex={0}
				onClick={() => {
					if (!disabled) {
						inputRef.current?.click();
					}
				}}
				onKeyDown={(event) => {
					if ((event.key === "Enter" || event.key === " ") && !disabled) {
						event.preventDefault();
						inputRef.current?.click();
					}
				}}
				onDragEnter={() => setIsDragging(true)}
				onDragOver={(event) => {
					event.preventDefault();
					setIsDragging(true);
				}}
				onDragLeave={() => setIsDragging(false)}
				onDrop={handleDrop}
				className={cn(
					"rounded-2xl border-2 border-dashed bg-white p-6 transition",
					isDragging ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-slate-300",
					disabled ? "cursor-not-allowed opacity-70" : "cursor-pointer"
				)}
			>
				<input
					ref={inputRef}
					type="file"
					accept="application/pdf,.pdf"
					onChange={handleInputChange}
					disabled={disabled}
					className="hidden"
				/>

				{value ? (
					<div className="space-y-4">
						<div className="flex items-start gap-4">
							<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
								<FileText size={22} />
							</div>
							<div className="min-w-0 flex-1">
								<p className="text-sm font-semibold text-slate-900">Resume selected</p>
								<p className="truncate text-sm text-slate-600">{value.name}</p>
								<p className="mt-1 text-xs text-slate-500">
									{(value.size / 1024 / 1024).toFixed(2)} MB - Uploaded when you submit
								</p>
							</div>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								onClick={(event) => {
									event.stopPropagation();
									onChange(null);
									if (inputRef.current) {
										inputRef.current.value = "";
									}
								}}
								disabled={disabled}
							>
								<X size={16} />
							</Button>
						</div>
						<div className="flex items-center gap-3">
							<a
								href={previewUrl}
								target="_blank"
								rel="noopener noreferrer"
								onClick={(e) => e.stopPropagation()}
								className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
							>
								Preview Resume
							</a>

							<p className="text-xs text-slate-500">Make sure to remove it before submitting if you don&#39;t want to upload.</p>
						</div>
					</div>
				) : (
					<div className="flex flex-col items-center justify-center gap-3 text-center">
						<div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
							<Upload size={22} />
						</div>
						<div>
							<p className="text-sm font-semibold text-slate-900">Click or drag and drop your PDF resume</p>
							<p className="mt-1 text-xs text-slate-500">
								Preview the file here and remove it before submitting your application.
							</p>
						</div>
					</div>
				)}
			</div>
			{parsing && (
				<p className="mt-2 text-sm text-slate-500">Analyzing resume with AI...</p>
			)}

			{parsedData && (
				<div className="mt-3 rounded-lg border border-slate-200 bg-white p-4">
					<p className="text-xs font-medium uppercase text-slate-500">AI Analysis</p>
					<div className="mt-2 flex items-center justify-between">
						<div>
							{Array.isArray(parsedData.skills) && parsedData.skills.length > 0 ? (
								<div className="flex flex-wrap gap-2">
									{parsedData.skills.map((s) => (
										<span key={s} className="inline-block rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">{s}</span>
									))}
								</div>
							) : (
								<p className="text-sm text-slate-500">No skills detected</p>
							)}
						</div>
						<div className="text-right">
							<p className="text-xs text-slate-500">Score</p>
							<p className="mt-1 text-lg font-bold text-blue-600">{parsedData.score ?? "—"}</p>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}