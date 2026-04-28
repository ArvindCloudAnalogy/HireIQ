import Link from "next/link";
import Image from "next/image";
import { getServerSession } from "next-auth";
import {featureCards} from "@/components/landing/FeaturedCards";
import {
  ArrowRight,
  BadgeCheck, 
  CheckCircle2,
  ChevronRight,
  Clock3,  
  LayoutDashboard,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

import Navbar from "@/components/shared/Navbar";
import PricingSection from "@/components/landing/PricingSection";
import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";

const trustLogos = [
  "Northstar",
  "CloudCore",
  "Summit HR",
  "Talently",
  "BrightOps",
  "HireFlow",
];


const pipeline = [
  { label: "Applied", count: 128, color: "bg-[var(--palette-cyan)]" },
  { label: "Screening", count: 42, color: "bg-[var(--palette-yellow)]" },
  { label: "Interview", count: 18, color: "bg-[var(--palette-orange)]" },
  { label: "Offer", count: 7, color: "bg-[var(--palette-pink)]" },
];

const metrics = [
  { label: "faster shortlists", value: "64%" },
  { label: "active pipelines", value: "2.4k" },
  { label: "interviews synced", value: "18k" },
];

const workflowSteps = [
  "Create a role and launch your hiring pipeline",
  "Review matched applicants with structured profiles",
  "Schedule interviews and collect team feedback",
  "Move decisions forward with clear reporting",
];

const footerColumns = [
  [
    "About Us",
    "Features",
    "Pricing",
    "Resources",
    "Blog",
    "Careers",
    "Start for Free",
    "Live Training",
    "ROI Calculator",
  ],
  [
    "Contact Us",
    "Integrations",
    "HireIQ Status",
    "Documentation",
    "OpenAPI Integration",
    "Affiliate Program",
    "Security",
    "Changelog",
    "Non-Profits",
  ],
  [
    "Vs. Bullhorn",
    "Vs. Workable",
    "Vs. Greenhouse",
    "Vs. JazzHR",
    "Vs. Vincere",
    "Vs. Loxo",
    "Vs. Zoho Recruit",
    "Vs. Recruit CRM",
    "Vs. SmartRecruiters",
  ],
];

function getDashboardLink(role?: string | null) {
  switch (role) {
    case "CANDIDATE":
      return "/candidate";
    case "HR_MANAGER":
      return "/hr";
    case "INTERVIEWER":
      return "/interviewer";
    default:
      return null;
  }
}

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  const dashboardLink = getDashboardLink(session?.user?.role);

  return (
    <div className="min-h-screen bg-[#f7fcfd] text-slate-950">
      <Navbar />

      <main>
        <section className="relative isolate px-5 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20 lg:pt-12">
          <div className="absolute inset-x-0 top-0 -z-10 h-full min-h-[720px] bg-[radial-gradient(circle_at_20%_10%,rgba(3,174,210,0.24),transparent_32%),radial-gradient(circle_at_82%_18%,rgba(248,222,34,0.22),transparent_26%),linear-gradient(180deg,#e9fbff_0%,#f7fcfd_70%,#ffffff_100%)]" />
          <div className="mx-auto grid max-w-[1500px] items-center gap-10 xl:grid-cols-[0.82fr_1.18fr] 2xl:grid-cols-[0.9fr_1.1fr]">
            <div className="min-w-0 animate-rise-up">
              <div className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-cyan-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur">
                <Sparkles className="size-4 text-primary" />
                <span>AI-powered recruitment workspace for growing teams</span>
              </div>

              <h1 className="max-w-3xl text-4xl font-semibold leading-[1.04] text-slate-950 sm:text-5xl lg:text-6xl 2xl:text-[4.5rem]">
                Transform how your team sources, tracks, and hires talent.
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                HireIQ brings applicant tracking, candidate profiles, interview coordination, and hiring analytics into one polished platform.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                {dashboardLink ? (
                  <Button asChild size="lg" className="h-12 rounded-full px-6 text-base shadow-lg shadow-cyan-500/20">
                    <Link href={dashboardLink}>
                      Go to dashboard
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="lg" className="h-12 rounded-full px-6 text-base shadow-lg shadow-cyan-500/20">
                      <Link href="/signup">
                        Start for free
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="h-12 rounded-full border-slate-300 bg-white px-6 text-base">
                      <Link href="/login">Sign in</Link>
                    </Button>
                  </>
                )}
              </div>

              <div className="mt-7 flex flex-col gap-3 text-sm text-slate-600 sm:flex-row sm:items-center">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-primary" />
                  No credit card required
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock3 className="size-4 text-primary" />
                  Setup in minutes
                </span>
              </div>
            </div>

            <div className="relative min-w-0 animate-float-in xl:pl-4">
              <div className="mx-auto w-full max-w-[860px] rounded-[2rem] border border-white bg-white/80 p-3 shadow-2xl shadow-cyan-900/15 backdrop-blur 2xl:max-w-[940px]">
                <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white">
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-950 px-5 py-4 text-white">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-primary">
                        <Image src="/assets/logo_HireIQ.svg" alt="HireIQ" width={26} height={26} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">HireIQ Command Center</p>
                        <p className="text-xs text-slate-300">Live hiring overview</p>
                      </div>
                    </div>
                    <div className="hidden items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs md:flex">
                      <span className="size-2 rounded-full bg-emerald-400" />
                      Synced
                    </div>
                  </div>

                  <div className="grid gap-0 lg:grid-cols-[170px_minmax(0,1fr)] 2xl:grid-cols-[200px_minmax(0,1fr)]">
                    <aside className="hidden border-r border-slate-200 bg-slate-50 p-4 lg:block">
                      {["Dashboard", "Jobs", "Candidates", "Interviews"].map((item, index) => (
                        <div
                          key={item}
                          className={`mb-2 flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${
                            index === 0 ? "bg-primary text-white" : "text-slate-600"
                          }`}
                        >
                          <span className={`size-2 rounded-full ${index === 0 ? "bg-white" : "bg-slate-300"}`} />
                          {item}
                        </div>
                      ))}
                    </aside>

                    <div className="min-w-0 p-5 sm:p-6">
                      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <p className="text-sm text-slate-500">Pipeline health</p>
                          <h2 className="text-2xl font-semibold leading-tight">Senior Product Designer</h2>
                        </div>
                        <Button size="sm" className="w-fit shrink-0 rounded-full">
                          Review matches
                          <ChevronRight className="size-4" />
                        </Button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {pipeline.map((item) => (
                          <div key={item.label} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
                            <span className={`mb-4 block h-1.5 rounded-full ${item.color}`} />
                            <p className="text-xs text-slate-500">{item.label}</p>
                            <p className="mt-1 text-2xl font-semibold">{item.count}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 grid gap-4 2xl:grid-cols-[1fr_230px]">
                        <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                          <div className="mb-4 flex items-center justify-between">
                            <p className="font-medium">Top candidates</p>
                            <p className="text-xs text-primary">AI ranked</p>
                          </div>
                          {["Aisha Khan", "Leo Martin", "Priya Shah"].map((name, index) => (
                            <div key={name} className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-sm last:mb-0">
                              <div className="flex items-center gap-3">
                                <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                  {name.split(" ").map((part) => part[0]).join("")}
                                </div>
                                <div>
                                  <p className="text-sm font-medium">{name}</p>
                                  <p className="text-xs text-slate-500">{index === 0 ? "Portfolio ready" : "Interview ready"}</p>
                                </div>
                              </div>
                              <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                                {96 - index * 4}%
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
                          <p className="font-medium">This week</p>
                          <div className="mt-4 space-y-4">
                            <div>
                              <p className="text-2xl font-semibold">31</p>
                              <p className="text-xs text-slate-500">new applicants</p>
                            </div>
                            <div>
                              <p className="text-2xl font-semibold">12</p>
                              <p className="text-xs text-slate-500">interviews booked</p>
                            </div>
                            <div className="rounded-xl bg-[var(--palette-yellow)]/30 p-3 text-sm text-slate-700">
                              4 candidates need feedback today.
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="companies" className="scroll-mt-24 border-y border-slate-200 bg-white py-8">
          <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
            <p className="text-center text-sm font-medium text-slate-500">
              Built for recruitment teams, agencies, and fast-moving hiring managers
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {trustLogos.map((logo) => (
                <div key={logo} className="flex h-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-500">
                  {logo}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-24 bg-white px-5 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="mb-3 inline-flex rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                  Easy-to-use recruitment software
                </p>
                <h2 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                  One platform for every hiring conversation.
                </h2>
              </div>
              <p className="max-w-2xl text-lg leading-8 text-slate-600">
                Bring roles, candidates, interviews, and feedback together so your team can move from applicant to offer with less switching and clearer priorities.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featureCards.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <article
                    key={feature.title}
                    className="group animate-reveal rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-cyan-900/10"
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                      <Icon className="size-6" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-950">{feature.title}</h3>
                    <p className="mt-3 leading-7 text-slate-600">{feature.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="relative bg-[#f7fcfd] px-5 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
            <div className="order-2 lg:order-1">
              <div className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-2xl shadow-cyan-900/10">
                <div className="rounded-[1.5rem] bg-slate-950 p-6 text-white">
                  <div className="mb-8 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-300">AI assistant</p>
                      <h3 className="text-2xl font-semibold">Candidate summary</h3>
                    </div>
                    <div className="rounded-full bg-white/10 p-3">
                      <MessageSquareText className="size-5 text-[var(--palette-yellow)]" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    {[
                      "Strong product design background with SaaS hiring experience.",
                      "Matches 8 of 10 role requirements from resume and profile.",
                      "Recommended next step: portfolio review with design lead.",
                    ].map((item) => (
                      <div key={item} className="flex gap-3 rounded-2xl bg-white/8 p-4">
                        <BadgeCheck className="mt-0.5 size-5 shrink-0 text-primary" />
                        <p className="text-sm leading-6 text-slate-200">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <p className="mb-3 inline-flex rounded-full bg-[var(--palette-orange)]/10 px-3 py-1 text-sm font-medium text-[var(--palette-orange)]">
                Smarter screening
              </p>
              <h2 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Shortlist candidates faster with structured hiring signals.
              </h2>
              <p className="mt-5 text-lg leading-8 text-slate-600">
                Keep notes, resumes, stage history, and interview feedback beside every application so reviewers can make decisions with full context.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {metrics.map((metric) => (
                  <div key={metric.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-3xl font-semibold text-slate-950">{metric.value}</p>
                    <p className="mt-1 text-sm text-slate-500">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-24 bg-white px-5 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="mb-3 inline-flex rounded-full bg-[var(--palette-pink)]/10 px-3 py-1 text-sm font-medium text-[var(--palette-pink)]">
                Hiring workflow
              </p>
              <h2 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                From role opening to offer, every step stays visible.
              </h2>
              <p className="mt-5 text-lg leading-8 text-slate-600">
                HireIQ keeps candidates, teams, and hiring stages connected across candidate, HR, and interviewer dashboards.
              </p>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-[#f7fcfd] p-5">
              <div className="space-y-4">
                {workflowSteps.map((step, index) => (
                  <div key={step} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                      {index + 1}
                    </div>
                    <p className="font-medium text-slate-800">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <PricingSection />

        <section className="px-5 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-slate-950 p-8 text-white shadow-2xl shadow-cyan-900/20 sm:p-12">
            <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary">
                  <LayoutDashboard className="size-7" />
                </div>
                <h2 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
                  Ready to run hiring from one clear dashboard?
                </h2>
                <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
                  Start organizing jobs, applications, interviews, and feedback in a workspace your whole hiring team can understand.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                {dashboardLink ? (
                  <Button asChild size="lg" className="h-12 rounded-full px-6">
                    <Link href={dashboardLink}>Open dashboard</Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="lg" className="h-12 rounded-full px-6">
                      <Link href="/signup">Start for free</Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="h-12 rounded-full border-white/20 bg-white/10 px-6 text-white hover:bg-white/20">
                      <Link href="/login">Sign in</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        <footer className="bg-[#102342] px-5 py-16 text-white sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-12 lg:grid-cols-[1.1fr_2.4fr]">
              <div>
                <Link href="/" className="inline-flex flex-col gap-3">
                  <div className="flex size-16 items-center justify-center rounded-xl bg-primary">
                    <Image src="/assets/logo_HireIQ.svg" alt="HireIQ Logo" width={42} height={42} />
                  </div>
                  <span className="text-2xl font-semibold">HireIQ</span>
                </Link>
                <p className="mt-5 max-w-sm text-lg leading-8 text-blue-50/90">
                  HireIQ is an AI recruitment platform helping HR teams and agencies source, track, interview, and hire with clarity.
                </p>
              </div>

              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {footerColumns.map((column, columnIndex) => (
                  <nav key={columnIndex} className="space-y-5">
                    {column.map((item) => (
                      <Link
                        key={item}
                        href="#"
                        className="block text-lg font-medium text-white transition hover:text-[var(--palette-yellow)]"
                      >
                        {item}
                      </Link>
                    ))}
                  </nav>
                ))}
              </div>
            </div>

            <div className="mt-16 flex flex-col items-start justify-between gap-8 border-t border-white/10 pt-10 md:flex-row md:items-center">
              <p className="text-sm text-blue-100/70">
                © 2026 HireIQ. All rights reserved.
              </p>

              <div className="flex flex-wrap gap-5">
                {["AICPA SOC", "GDPR", "CCPA"].map((badge) => (
                  <div
                    key={badge}
                    className="flex size-20 items-center justify-center rounded-full border border-cyan-200/30 bg-white/10 text-center text-xs font-semibold text-white shadow-lg shadow-black/10"
                  >
                    {badge}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
