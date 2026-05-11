import Link from "next/link";
import { getServerSession } from "next-auth";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
  Award,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";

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

export default async function WhyChooseUsPage() {
  const session = await getServerSession(authOptions);
  const dashboardLink = getDashboardLink(session?.user?.role);

  const benefits = [
    {
      icon: Zap,
      title: "AI-Powered Matching",
      description: "Our intelligent algorithms match candidates with opportunities based on skills, culture fit, and career aspirations - not just keywords."
    },
    {
      icon: Users,
      title: "Talent Marketplace",
      description: "Connect with thousands of pre-vetted professionals or let companies discover your profile through our intelligent search system."
    },
    {
      icon: TrendingUp,
      title: "Career Growth",
      description: "Access tools and resources to develop your career, track progress, and reach your professional goals with personalized recommendations."
    },
    {
      icon: Globe,
      title: "Global Reach",
      description: "Connect with opportunities across industries and geographies. Whether remote or onsite, find roles that fit your lifestyle."
    },
    {
      icon: Lock,
      title: "Secure & Private",
      description: "Your data is protected with enterprise-grade security. Control what information is visible to recruiters and employers."
    },
    {
      icon: Award,
      title: "Quality First",
      description: "We prioritize quality over quantity. Every employer and candidate is vetted to ensure a positive, professional experience."
    }
  ];

  const stats = [
    { number: "50K+", label: "Active Candidates" },
    { number: "1000+", label: "Employers" },
    { number: "10K+", label: "Jobs Posted" },
    { number: "95%", label: "Satisfaction Rate" }
  ];

  const seekerHighlights = [
    { label: "Match quality", value: "96%", icon: Sparkles },
    { label: "Avg. response", value: "2.4d", icon: Clock },
    { label: "Verified roles", value: "10K+", icon: Briefcase },
  ];

  const employerHighlights = [
    { label: "Shortlist speed", value: "3x", icon: Zap },
    { label: "Screened profiles", value: "50K+", icon: Users },
    { label: "Hiring visibility", value: "Live", icon: Search },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 py-20 sm:px-6 lg:px-8 pt-10 sm:pt-16 lg:pt-24">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 right-1/4 w-72 h-72 bg-cyan-400/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl" />
          </div>

          <div className="mx-auto max-w-6xl">
            <div className="text-center space-y-6">
              <h1 className="text-5xl sm:text-6xl font-bold text-slate-900">
                Why Choose <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-600 to-blue-600">CloudAnalogy?</span>
              </h1>
              <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                We&apos;ve reimagined recruitment to be smarter, fairer, and more effective for both candidates and employers.
              </p>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="px-4 py-16 sm:px-6 lg:px-8 bg-slate-50">
          <div className="mx-auto max-w-6xl">
            <div className="grid md:grid-cols-4 gap-8">
              {stats.map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-4xl font-bold text-cyan-600 mb-2">{stat.number}</div>
                  <div className="text-slate-600">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-16 text-center">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">What Sets Us Apart</h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Our platform combines cutting-edge technology with human insight to deliver superior results.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {benefits.map((benefit, i) => {
                const Icon = benefit.icon;
                return (
                  <Card key={i} className="hover:shadow-lg hover:border-cyan-300 transition-all">
                    <CardContent className="p-6">
                      <Icon className="size-10 text-cyan-600 mb-4" />
                      <h3 className="text-lg font-bold text-slate-900 mb-2">{benefit.title}</h3>
                      <p className="text-slate-600">{benefit.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why Different Section */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-slate-50">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-4xl font-bold text-slate-900 mb-12 text-center">How We&apos;re Different</h2>

            <div className="space-y-12">
              <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-800">
                    <Sparkles className="size-4" />
                    Candidate experience
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">For Job Seekers</h3>
                  <ul className="space-y-3.5">
                    {[
                      "Transparent salary and benefits information",
                      "Application tracking and status updates",
                      "Interview preparation resources",
                      "Career pathway recommendations",
                      "No spam or irrelevant job suggestions"
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="size-5 text-green-600 mt-0.5 shrink-0" />
                        <span className="text-slate-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="overflow-hidden rounded-2xl border border-cyan-200 bg-linear-to-br from-cyan-50 to-blue-100 p-6 shadow-sm">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase text-cyan-700">Your job search</p>
                      <h4 className="mt-1 text-2xl font-bold text-slate-900">Matched, tracked, and clear</h4>
                    </div>
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-cyan-600 shadow-sm">
                      <Briefcase className="size-6" />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    {seekerHighlights.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.label} className="rounded-xl bg-white/85 p-4 shadow-sm ring-1 ring-white/70">
                          <Icon className="mb-3 size-5 text-cyan-600" />
                          <p className="text-2xl font-bold text-slate-900">{item.value}</p>
                          <p className="text-sm font-medium text-slate-600">{item.label}</p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 rounded-xl bg-white/85 p-5 shadow-sm ring-1 ring-white/70">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-900">Senior Salesforce Developer</p>
                        <p className="text-sm text-slate-600">Cloudanalogy - Remote friendly</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">94% match</span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
                      <span className="rounded-full bg-cyan-100 px-3 py-1">Salary shown</span>
                      <span className="rounded-full bg-blue-100 px-3 py-1">Fast apply</span>
                      <span className="rounded-full bg-white px-3 py-1">Interview guide</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
                <div className="order-2 overflow-hidden rounded-2xl border border-blue-200 bg-linear-to-br from-blue-50 to-cyan-100 p-6 shadow-sm lg:order-1">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase text-blue-700">Hiring command center</p>
                      <h4 className="mt-1 text-2xl font-bold text-slate-900">Cleaner pipelines, better decisions</h4>
                    </div>
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                      <ShieldCheck className="size-6" />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    {employerHighlights.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.label} className="rounded-xl bg-white/85 p-4 shadow-sm ring-1 ring-white/70">
                          <Icon className="mb-3 size-5 text-blue-600" />
                          <p className="text-2xl font-bold text-slate-900">{item.value}</p>
                          <p className="text-sm font-medium text-slate-600">{item.label}</p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 space-y-3 rounded-xl bg-white/85 p-5 shadow-sm ring-1 ring-white/70">
                    {[
                      { name: "Aarav Mehta", role: "Frontend Engineer", score: "92" },
                      { name: "Priya Sharma", role: "QA Automation Lead", score: "89" },
                      { name: "Maya Iyer", role: "Cloud Consultant", score: "87" },
                    ].map((candidate) => (
                      <div key={candidate.name} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-white p-3">
                        <div>
                          <p className="font-bold text-slate-900">{candidate.name}</p>
                          <p className="text-sm text-slate-600">{candidate.role}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">{candidate.score}% fit</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="order-1 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:order-2">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">
                    <Users className="size-4" />
                    Employer workflow
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">For Employers</h3>
                  <ul className="space-y-3.5">
                    {[
                      "Quality-filtered candidate database",
                      "Advanced screening and interview tools",
                      "Collaborative hiring workflows",
                      "Real-time hiring analytics",
                      "Reduced time-to-hire and cost-per-hire"
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="size-5 text-green-600 mt-0.5 shrink-0" />
                        <span className="text-slate-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <div className="bg-linear-to-r from-cyan-600 to-blue-600 rounded-2xl p-12 text-center text-white">
              <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Hiring?</h2>
              <p className="text-lg mb-8 text-cyan-100">
                Join thousands of companies and candidates already using HireIQ.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {dashboardLink ? (
                  <Button asChild size="lg" variant="outline" className="min-w-43.75 rounded-xl border border-white bg-white px-6 font-semibold text-cyan-700 shadow-md transition-all duration-200 hover:bg-slate-100 hover:text-cyan-800 hover:shadow-lg active:scale-95">
                    <Link href={dashboardLink}>
                      Go to Dashboard
                      <ArrowRight className="ml-2 size-4" />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="lg" variant="outline" className="min-w-43.75 rounded-xl border border-white bg-white px-6 font-semibold text-cyan-700 shadow-md transition-all duration-200 hover:bg-slate-100 hover:text-cyan-800 hover:shadow-lg active:scale-95">
                      <Link href="/signup">Get Started Today</Link>
                    </Button>
                    <Button asChild size="lg" variant="outline" className="min-w-43.75 rounded-xl border border-white bg-white px-6 font-semibold text-cyan-700 shadow-md transition-all duration-200 hover:bg-slate-100 hover:text-cyan-800 hover:shadow-lg active:scale-95">
                      <Link href="/login">Sign In</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
