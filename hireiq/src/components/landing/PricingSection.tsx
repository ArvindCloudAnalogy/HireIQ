"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";

const plans = [
	{
		name: "Professional Plan",
		description: "For individuals and small teams",
		monthly: 1499,
		yearly: 1199,
		features: [
			"Up to 15 jobs per account",
			"Up to 10,000 candidates",
			"Unlimited hiring managers",
			"Candidate pipeline dashboard",
		],
	},
	{
		name: "Enterprise Plan",
		description: "For growing teams",
		monthly: 3499,
		yearly: 2799,
		features: [
			"Unlimited jobs",
			"Unlimited candidates",
			"Unlimited hiring managers",
			"Workflow automation",
			"Interview scheduling",
		],
	},
	{
		name: "Enterprise Plus Plan",
		description: "For industry leaders",
		monthly: 5499,
		yearly: 4399,
		popular: true,
		features: [
			"Everything in Enterprise",
			"User groups",
			"Advanced report builder",
			"Single sign on",
			"ChatGPT and LLM integration",
			"HireIQ Open API",
			"Priority support",
			"Access to beta features",
		],
	},
	{
		name: "Custom Plan",
		description: "For custom integrations",
		custom: true,
		features: [
			"Everything in Enterprise Plus",
			"Dedicated account manager",
			"Phone support",
			"Custom features",
			"Custom integrations",
			"Custom compliance and reports",
		],
	},
];

const currencyFormatter = new Intl.NumberFormat("en-IN", {
	maximumFractionDigits: 0,
	style: "currency",
	currency: "INR",
});

export default function PricingSection() {
	const [billingCycle, setBillingCycle] = useState<"yearly" | "monthly">("yearly");
	const isYearly = billingCycle === "yearly";

	return (
		<section id="pricing" className="scroll-mt-24 bg-white px-5 py-20 sm:px-6 lg:px-8">
			<div className="mx-auto max-w-7xl">
				<div className="text-center">
					<p className="mb-3 inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
						Simple plans
					</p>
					<h2 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
						Simple and transparent pricing
					</h2>
					<p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-slate-600">
						For recruiters and HR teams. Candidates use HireIQ free to find and apply for jobs.
					</p>
				</div>

				<div className="mt-8 flex items-center justify-center gap-4 text-sm font-medium text-slate-700">
					<span className={isYearly ? "text-slate-950" : "text-slate-500"}>Yearly plans</span>
					<button
						type="button"
						aria-label="Toggle billing cycle"
						aria-pressed={!isYearly}
						onClick={() => setBillingCycle(isYearly ? "monthly" : "yearly")}
						className="relative h-7 w-14 rounded-full bg-primary p-1 transition focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/30"
					>
						<span
							className={`block size-5 rounded-full bg-white shadow-sm transition-transform ${
								isYearly ? "translate-x-0" : "translate-x-7"
							}`}
						/>
					</button>
					<span className={!isYearly ? "text-slate-950" : "text-slate-500"}>Monthly plans</span>
				</div>

				<div className="mt-10 grid gap-4 lg:grid-cols-4">
					{plans.map((plan) => {
						const isPopular = plan.popular;
						const price = plan.custom ? null : plan[isYearly ? "yearly" : "monthly"];

						return (
							<article
								key={plan.name}
								className={`relative flex min-h-140 flex-col rounded-xl p-6 shadow-sm ${
									isPopular
										? "overflow-hidden bg-primary text-white shadow-xl shadow-cyan-500/20"
										: "bg-slate-100 text-slate-950"
								}`}
							>
								{isPopular && (
									<span className="absolute right-5 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-primary">
										Popular
									</span>
								)}

								<div>
									<h3 className="text-lg font-semibold">{plan.name}</h3>
									<p className={`mt-2 text-sm ${isPopular ? "text-white/90" : "text-slate-600"}`}>
										{plan.description}
									</p>
								</div>

								<div className="mt-7">
									{plan.custom ? (
										<p className="text-3xl font-semibold">On Demand</p>
									) : (
										<p className="flex items-end gap-1">
											<span className="text-4xl font-semibold">
												{currencyFormatter.format(price ?? 0)}
											</span>
											<span className={`pb-1 text-sm ${isPopular ? "text-white/90" : "text-slate-600"}`}>
												/per user per month
											</span>
										</p>
									)}
									{isYearly && !plan.custom ? (
										<p className={`mt-2 text-xs ${isPopular ? "text-white/80" : "text-slate-500"}`}>
											Billed annually
										</p>
									) : (
										<div>
											&nbsp;
										</div>
									)}
								</div>

								<Button
									asChild
									className={`mt-8 h-11 rounded-lg ${
										isPopular
											? "bg-(--palette-yellow) text-slate-950 hover:bg-(--palette-yellow)/90"
											: "bg-emerald-500 text-white hover:bg-emerald-600"
									}`}
								>
									<Link href={plan.custom ? "/login" : "/signup"}>
										{plan.custom ? "Contact Us" : "Start Free Trial"}
									</Link>
								</Button>

								<div className={`my-8 h-px ${isPopular ? "bg-white/30" : "bg-slate-300"}`} />

								<ul className="space-y-4">
									{plan.features.map((feature) => (
										<li key={feature} className="flex gap-3 text-sm leading-6">
											<CheckCircle2
												className={`mt-0.5 size-4 shrink-0 ${
													isPopular ? "text-white" : "text-primary"
												}`}
											/>
											<span>{feature}</span>
										</li>
									))}
								</ul>
							</article>
						);
					})}
				</div>

				<p className="mt-4 text-center text-xs italic text-slate-500">
					Prices are listed in INR. GST may apply based on your billing details.
				</p>

				<div className="mt-8 flex justify-center">
					<Button asChild className="h-11 rounded-lg px-8">
						<Link href="/signup">Compare all price plans</Link>
					</Button>
				</div>
			</div>
		</section>
	);
}
