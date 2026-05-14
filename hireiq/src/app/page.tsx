import Link from "next/link";
import Image from "next/image";
import { getServerSession } from "next-auth";
import {
  ArrowRight,
  CheckCircle2, 
  Users,
  TrendingUp,
  Globe,
  Award,
  MessageSquare,
  Target,
  Briefcase,
  Star,
  MapPin,
  Banknote,
  Sparkles,
} from "lucide-react";

import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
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

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  const dashboardLink = getDashboardLink(session?.user?.role);

  type FeaturedJob = {
    id: string;
    title: string;
    postedBy: { name: string };
    location?: string;
    salaryMin?: number | null;
    salaryMax?: number | null;
    isRemote?: boolean;
  };

  // Fetch jobs from API
  let jobs: FeaturedJob[] = [];
  try {
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const response = await fetch(`${baseUrl}/api/jobs?page=1`, {
      next: { revalidate: 3600 }, // Revalidate every hour
    });
    if (response.ok) {
      const data = (await response.json()) as { data?: FeaturedJob[] };
      jobs = data.data || [];
    }
  } catch (error) {
    console.error("Failed to fetch jobs:", error);
  }

  // Format salary
  const formatSalary = (min?: number | null, max?: number | null) => {
    if (!min && !max) return "Competitive";
    if (min && max) return `₹${(min / 1000).toFixed(0)}k - ₹${(max / 1000).toFixed(0)}k`;
    if (min) return `₹${(min / 1000).toFixed(0)}k+`;
    if (max) return `Up to ₹${(max / 1000).toFixed(0)}k`;
    return "Competitive";
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 py-20 sm:px-6 lg:px-8 pt-6 sm:pt-8 lg:pt-10">
          {/* <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 right-1/4 w-72 h-72 bg-cyan-400/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl" />
          </div> */}

          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
              {/* Left Content */}
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-2">
                    <Sparkles className="size-4 text-cyan-600" />
                    <span className="text-sm font-medium text-cyan-900">Cloudanalogy Careers</span>
                  </div>

                  <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight text-slate-900">
                    Find Your Place<br/>
                    <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-600 to-blue-600">at Cloudanalogy.</span>
                  </h1>

                  <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl">
                    Join our talented team of cloud experts, developers, and innovators. Explore open positions and become part of our mission to transform businesses through cloud solutions.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  {dashboardLink ? (
                    <Button asChild size="lg" className="rounded-lg px-8 h-12 text-base font-semibold">
                      <Link href={dashboardLink}>
                        Go to Dashboard
                        <ArrowRight className="ml-2 size-4" />
                      </Link>
                    </Button>
                  ) : (
                    <>
                      <Button asChild size="lg" className="rounded-lg px-8 h-12 text-base font-semibold bg-linear-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
                        <Link href="/signup">
                          Get Started Free
                          <ArrowRight className="ml-2 size-4" />
                        </Link>
                      </Button>
                      <Button asChild size="lg" variant="outline" className="rounded-lg px-8 h-12 text-base font-semibold border-2">
                        <Link href="/login">Sign In</Link>
                      </Button>
                    </>
                  )}
                </div>

              
              </div>

              {/* Right Image */}
              <div className="hidden lg:block">
                <div className="relative">
                  <div className="absolute inset-0 bg-linear-to-br from-cyan-600/5 to-blue-600/5 rounded-2xl" />
                  <div className="relative bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
                    <div className="bg-linear-to-br from-slate-50 to-slate-100 p-6">
                      <div className="space-y-6">
                        <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                          <div className="flex size-12 items-center justify-center rounded-lg bg-green-100">
                            <Users className="size-6 text-green-600" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">50K+ Users</p>
                            <p className="text-sm text-slate-500">Active on HireIQ</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                          <div className="flex size-12 items-center justify-center rounded-lg bg-blue-100">
                            <Briefcase className="size-6 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">10,000+ Jobs</p>
                            <p className="text-sm text-slate-500">Available now</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                          <div className="flex size-12 items-center justify-center rounded-lg bg-purple-100">
                            <TrendingUp className="size-6 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">95% Match Rate</p>
                            <p className="text-sm text-slate-500">AI-powered matching</p>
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

        {/* Services Section */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-slate-50">
          <div className="mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
                Complete Recruitment Solutions
              </h2>
              <p className="text-lg text-slate-700 max-w-2xl mx-auto font-medium">
                Everything you need to succeed, whether you&apos;re hiring or being hired
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Target,
                  title: "Cloud Expertise",
                  description: "Work with industry leaders in cloud solutions and innovation",
                  color: "bg-blue-100 text-blue-600",
                },
                {
                  icon: MessageSquare,
                  title: "Collaborative Culture",
                  description: "Join a team that values creativity, growth, and teamwork",
                  color: "bg-cyan-100 text-cyan-600",
                },
                {
                  icon: TrendingUp,
                  title: "Career Growth",
                  description: "Continuous learning and professional development opportunities",
                  color: "bg-purple-100 text-purple-600",
                },
                {
                  icon: Award,
                  title: "Industry Recognition",
                  description: "Be part of an award-winning organization trusted by enterprises",
                  color: "bg-green-100 text-green-600",
                },
              ].map((service, index) => {
                const Icon = service.icon;
                return (
                  <div key={index} className="p-6 bg-white rounded-xl border border-slate-200 hover:border-cyan-300 hover:shadow-lg transition-all duration-300 group">
                    <div className={`flex size-12 items-center justify-center rounded-lg ${service.color} mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className="size-6" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{service.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{service.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why Choose HireIQ */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white">
          <div className="mx-auto max-w-6xl">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <h2 className="text-4xl sm:text-5xl font-bold text-slate-900">
                    About <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-600 to-blue-600">Cloudanalogy</span>
                  </h2>
                  <p className="text-lg text-slate-700 font-medium">
                    We transform businesses through cloud consulting, AI solutions, and enterprise technology.
                  </p>
                </div>

                <div className="space-y-4">
                  {[
                    "Global team across 50+ countries",
                    "Industry certifications and partnerships",
                    "Proven expertise in cloud transformation",
                    "Cutting-edge technology stack",
                    "Commitment to innovation and excellence",
                    "Diverse, inclusive workplace culture",
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="flex size-6 items-center justify-center rounded-full bg-green-100 shrink-0">
                        <CheckCircle2 className="size-4 text-green-600" />
                      </div>
                      <span className="text-slate-700 font-medium">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button asChild size="lg" className="rounded-lg px-8 h-12 text-base font-semibold">
                  <Link href="/about">
                    Learn More About Cloudanalogy
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </div>

              <div className="space-y-6">
                <div className="p-8 bg-linear-to-br from-slate-900 to-slate-800 rounded-xl text-white space-y-6">
                  <div>
                    <h3 className="text-cyan-400 font-bold text-sm mb-3">FOR JOB SEEKERS</h3>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2">
                        <ArrowRight className="size-4 text-cyan-400" />
                        <span>Browse 10,000+ verified jobs</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <ArrowRight className="size-4 text-cyan-400" />
                        <span>One-click applications</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <ArrowRight className="size-4 text-cyan-400" />
                        <span>Track all applications in real-time</span>
                      </li>
                    </ul>
                  </div>

                  <div className="border-t border-slate-700 pt-6">
                    <h3 className="text-cyan-400 font-bold text-sm mb-3">FOR HIRING MANAGERS</h3>
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2">
                        <ArrowRight className="size-4 text-cyan-400" />
                        <span>Post and manage job openings</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <ArrowRight className="size-4 text-cyan-400" />
                        <span>Review candidate applications</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <ArrowRight className="size-4 text-cyan-400" />
                        <span>Schedule interviews and collaborate</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Jobs */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-slate-50">
          <div className="mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
                Open Positions
              </h2>
              <p className="text-lg text-slate-700 font-medium">
                Join our team at Cloudanalogy
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {(jobs.length > 0 ? jobs : [
                {
                  id: "1",
                  title: "Senior Product Designer",
                  postedBy: { name: "TechVision Inc" },
                  location: "San Francisco, CA",
                  salaryMin: 120000,
                  salaryMax: 160000,
                  isRemote: false,
                },
                {
                  id: "2",
                  title: "Full Stack Developer",
                  postedBy: { name: "CloudScale AI" },
                  location: "New York, NY",
                  salaryMin: 100000,
                  salaryMax: 140000,
                  isRemote: false,
                },
                {
                  id: "3",
                  title: "Data Scientist",
                  postedBy: { name: "Analytics Pro" },
                  location: "Remote",
                  salaryMin: 110000,
                  salaryMax: 150000,
                  isRemote: true,
                },
              ] satisfies FeaturedJob[]).map((job: FeaturedJob) => (
                <div key={job.id} className="p-6 bg-white rounded-xl border border-slate-200 hover:border-cyan-300 hover:shadow-lg transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                      <p className="text-sm text-cyan-600 font-semibold">{job.postedBy.name}</p>
                    </div>
                    <Star className="size-5 text-yellow-400 fill-yellow-400" />
                  </div>

                  <div className="space-y-2 mb-6 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4 text-cyan-600" />
                      <span>{job.location || 'Location TBD'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Banknote className="size-4 text-cyan-600" />
                      <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="size-4 text-cyan-600" />
                      <span>{job.isRemote ? 'Remote' : 'On-site'}</span>
                    </div>
                  </div>

                  <Button asChild className="w-full rounded-lg" size="sm">
                    <Link href={`/jobs/${job.id}`}>View & Apply</Link>
                  </Button>
                </div>
              ))}
            </div>

            <div className="text-center">
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="rounded-lg px-8 h-12 text-base font-semibold">
                  <Link href="/jobs">
                    Explore All Jobs
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-lg px-8 h-12 text-base font-semibold">
                  <Link href="/opportunities">
                    Join Our Team
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative overflow-hidden bg-linear-to-r from-slate-900 via-blue-900 to-cyan-900 px-4 py-16 sm:px-6 lg:px-8">
          <div className="absolute inset-0 bg-linear-to-b from-transparent to-black/20" />

          <div className="mx-auto max-w-4xl text-center space-y-8 relative z-10">
            <h2 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
              Ready to Join Cloudanalogy?
            </h2>
            <p className="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto">
              Apply now and be part of our mission to transform businesses through cloud innovation.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              {dashboardLink ? (
                <Button asChild size="lg" className="rounded-lg px-8 h-12 text-base font-semibold bg-white text-slate-900 hover:bg-slate-50">
                  <Link href={dashboardLink}>
                    Open Dashboard
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg" className="rounded-lg px-8 h-12 text-base font-semibold bg-white text-slate-900 hover:bg-slate-50">
                    <Link href="/signup">
                      Apply Now
                      <ArrowRight className="ml-2 size-4" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="rounded-lg px-8 h-12 text-base font-semibold border-2 border-white text-black hover:bg-white/10">
                    <Link href="/login">Sign In</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Global Presence */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-white">
          <div className="mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
                Global Presence
              </h2>
              <p className="text-lg text-slate-700 font-medium">
                Serving 50+ countries with local expertise
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
              {[
                { region: "North America", offices: "3 offices" },
                { region: "Europe", offices: "5 offices" },
                { region: "Asia Pacific", offices: "8 offices" },
                { region: "Other Regions", offices: "2 offices" },
              ].map((item, index) => (
                <div key={index} className="p-8 bg-slate-50 rounded-xl border border-slate-200 hover:border-cyan-300 hover:shadow-md transition-all">
                  <Globe className="size-10 text-cyan-600 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{item.region}</h3>
                  <p className="text-slate-600">{item.offices}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-900 text-white px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="grid md:grid-cols-4 gap-12 mb-12">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <Image
                    src="/assets/logo_HireIQ.svg"
                    alt="HireIQ Logo"
                    width={40}
                    height={40}
                    className="w-10 h-10"
                  />
                  <span className="text-2xl font-bold text-white">HireIQ</span>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Transforming recruitment through intelligent technology and human connection.
                </p>
              </div>

              <div>
                <h4 className="font-bold mb-4 text-white">Company</h4>
                <ul className="space-y-2 text-slate-400 text-sm">
                  <li><Link href="/" className="hover:text-white transition">About Us</Link></li>
                  <li><Link href="/" className="hover:text-white transition">Blog</Link></li>
                  <li><Link href="/" className="hover:text-white transition">Careers</Link></li>
                  <li><Link href="/" className="hover:text-white transition">Contact</Link></li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold mb-4 text-white">For Job Seekers</h4>
                <ul className="space-y-2 text-slate-400 text-sm">
                  <li><Link href="/jobs" className="hover:text-white transition">Find Jobs</Link></li>
                  <li><Link href="/candidate" className="hover:text-white transition">Dashboard</Link></li>
                  <li><Link href="/about" className="hover:text-white transition">About Cloudanalogy</Link></li>
                  <li><Link href="/" className="hover:text-white transition">FAQ</Link></li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold mb-4 text-white">For Hiring Managers</h4>
                <ul className="space-y-2 text-slate-400 text-sm">
                  <li><Link href="/hr" className="hover:text-white transition">Dashboard</Link></li>
                  <li><Link href="/jobs" className="hover:text-white transition">Open Positions</Link></li>
                  <li><Link href="/" className="hover:text-white transition">Resources</Link></li>
                  <li><Link href="/" className="hover:text-white transition">Support</Link></li>
                </ul>
              </div>
            </div>

            <div className="border-t border-slate-700 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-sm">
              <p>&copy; 2026 HireIQ. All rights reserved.</p>
              <div className="flex gap-6">
                <Link href="/" className="hover:text-white transition">Privacy Policy</Link>
                <Link href="/" className="hover:text-white transition">Terms of Service</Link>
                <Link href="/" className="hover:text-white transition">Security</Link>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
