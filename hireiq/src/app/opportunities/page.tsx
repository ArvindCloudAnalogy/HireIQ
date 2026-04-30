import Link from "next/link";
import { MapPin, DollarSign, Briefcase, ArrowRight, Users, Zap } from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function OpportunitiesPage() {
  const opportunities = [
    {
      title: "Senior Full Stack Engineer",
      department: "Engineering",
      location: "San Francisco, CA",
      type: "Full-time",
      experience: "5+ years",
      description: "Help us build the next generation of recruitment technology using Next.js, TypeScript, and cloud infrastructure."
    },
    {
      title: "Product Manager",
      department: "Product",
      location: "New York, NY",
      type: "Full-time",
      experience: "4+ years",
      description: "Define and shape the product roadmap for our AI-powered matching algorithms and user experience improvements."
    },
    {
      title: "Machine Learning Engineer",
      department: "AI/ML",
      location: "Remote",
      type: "Full-time",
      experience: "3+ years",
      description: "Design and implement intelligent matching algorithms that connect candidates with their ideal opportunities."
    },
    {
      title: "Customer Success Manager",
      department: "Operations",
      location: "Chicago, IL",
      type: "Full-time",
      experience: "2+ years",
      description: "Build lasting relationships with our enterprise clients and ensure they achieve maximum value from HireIQ."
    },
    {
      title: "UI/UX Designer",
      department: "Design",
      location: "Remote",
      type: "Full-time",
      experience: "3+ years",
      description: "Craft intuitive and beautiful interfaces that make recruitment effortless for candidates and employers."
    },
    {
      title: "Data Analyst",
      department: "Analytics",
      location: "Austin, TX",
      type: "Full-time",
      experience: "2+ years",
      description: "Drive insights from our platform data to improve matching accuracy and user outcomes."
    }
  ];

  const benefits = [
    "Competitive salary and equity",
    "Comprehensive health insurance",
    "Remote work flexibility",
    "Professional development budget",
    "Unlimited PTO",
    "Collaborative team environment"
  ];

  const culture = [
    {
      icon: Users,
      title: "Collaborative",
      description: "We work together across teams to solve challenging problems in recruitment."
    },
    {
      icon: Zap,
      title: "Innovation-Driven",
      description: "We encourage experimentation and learning from failures as we push the boundaries of HR tech."
    },
    {
      icon: Briefcase,
      title: "Mission-Focused",
      description: "Everyone on our team is passionate about transforming the recruitment industry."
    }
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
                Join the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">HireIQ Team</span>
              </h1>
              <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                Help us build the future of recruitment. We're looking for talented individuals who are passionate about transforming how the world hires.
              </p>
            </div>
          </div>
        </section>

        {/* Culture Section */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-slate-50">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">Our Culture</h2>
              <p className="text-lg text-slate-600">What makes working at HireIQ special</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {culture.map((item, i) => {
                const Icon = item.icon;
                return (
                  <Card key={i} className="hover:shadow-lg hover:border-cyan-300 transition-all">
                    <CardContent className="p-6">
                      <Icon className="size-10 text-cyan-600 mb-4" />
                      <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                      <p className="text-slate-600">{item.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">Why Join HireIQ?</h2>
              <p className="text-lg text-slate-600">Competitive benefits and a supportive work environment</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto mb-12">
              {benefits.map((benefit, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="w-6 h-6 rounded-full bg-cyan-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-2 h-2 bg-cyan-600 rounded-full" />
                  </div>
                  <span className="text-slate-700 text-lg">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Open Positions */}
        <section className="px-4 py-20 sm:px-6 lg:px-8 bg-slate-50">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <h2 className="text-4xl font-bold text-slate-900 mb-4">Open Positions</h2>
              <p className="text-lg text-slate-600">Join our growing team</p>
            </div>

            <div className="space-y-6">
              {opportunities.map((job, i) => (
                <Card key={i} className="hover:shadow-lg hover:border-cyan-300 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-1">{job.title}</h3>
                        <p className="text-cyan-600 font-semibold text-sm">{job.department}</p>
                      </div>
                      <span className="bg-cyan-100 text-cyan-700 px-3 py-1 rounded-full text-sm font-medium">
                        {job.type}
                      </span>
                    </div>

                    <p className="text-slate-700 mb-4">{job.description}</p>

                    <div className="flex flex-wrap gap-6 text-sm text-slate-600 mb-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 text-cyan-600" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-2">
                        <Briefcase className="size-4 text-cyan-600" />
                        {job.experience}
                      </div>
                    </div>

                    <Button asChild className="w-full sm:w-auto">
                      <Link href={`/apply/${i}`}>
                        Learn More & Apply
                        <ArrowRight className="ml-2 size-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="mt-12 p-8 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Don't see your role?</h3>
              <p className="text-slate-600 mb-4">
                We're always looking for talented individuals. Send us your resume and let us know how you'd like to contribute to HireIQ.
              </p>
              <Button asChild variant="outline">
                <Link href="/contact">Get in Touch</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl p-12 text-center text-white">
              <h2 className="text-4xl font-bold mb-4">Ready to Make an Impact?</h2>
              <p className="text-lg mb-8 text-cyan-100">
                Apply now and be part of the recruitment revolution.
              </p>
              <Button asChild size="lg" className="bg-white text-cyan-600 hover:bg-slate-100">
                <Link href="/signup">Start Your Application</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
