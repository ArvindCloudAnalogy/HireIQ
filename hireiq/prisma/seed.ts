import prismaClientPkg from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcryptjs from "bcryptjs";

const { PrismaClient } = prismaClientPkg;

const adapter = new PrismaPg({
	connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
	adapter,
});

async function main() {
	console.log("🌱 Seeding database...");

	// Clean existing data
	await prisma.$executeRawUnsafe(`
		TRUNCATE TABLE
			"interviews",
			"applications",
			"jobs",
			"users",
			"sessions",
			"accounts",
			"verification_tokens"
		RESTART IDENTITY CASCADE;
	`);

	// Create HR Manager
	const hrUser = await prisma.user.create({
		data: {
			name: "Muskan",
			email: "hr@hr.com",
			password: await bcryptjs.hash("user@7048", 10),
			role: "HR_MANAGER",
			avatarUrl: null,
		},
	});

	console.log("✅ Created HR Manager:", hrUser.email);

	// Create Jobs
	const jobs = await prisma.job.createMany({
		data: [
			{
				title: "Senior Frontend Engineer",
				description:
					"We are looking for an experienced frontend engineer to join our team. You will work with React, Next.js, and modern web technologies.",
				requirements:
					"- 5+ years of experience with React\n- Strong TypeScript skills\n- Experience with Tailwind CSS\n- Knowledge of state management (Redux, Zustand)\n- Team collaboration and communication skills",
				skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Git"],
				location: "Bangalore, India",
				salaryMin: 2500000, // 25 LPA
				salaryMax: 4000000, // 40 LPA
				isRemote: true,
				isActive: true,
				postedById: hrUser.id,
			},
			{
				title: "Backend Developer (Node.js)",
				description:
					"Join our backend team and build scalable APIs and microservices. You'll work with Node.js, PostgreSQL, and modern DevOps practices.",
				requirements:
					"- 3+ years of Node.js experience\n- Strong SQL/database design skills\n- REST API design and GraphQL experience\n- Docker and containerization knowledge\n- Experience with CI/CD pipelines",
				skills: ["Node.js", "PostgreSQL", "Docker", "GraphQL", "AWS"],
				location: "Hyderabad, India",
				salaryMin: 1800000, // 18 LPA
				salaryMax: 3000000, // 30 LPA
				isRemote: false,
				isActive: true,
				postedById: hrUser.id,
			},
			{
				title: "Full Stack Engineer",
				description:
					"We need a versatile full-stack engineer who can work on both frontend and backend. Ideal candidate will have experience building complete web applications.",
				requirements:
					"- 4+ years of web development experience\n- Proficiency in React and Node.js\n- Database design and SQL\n- RESTful API design\n- Agile methodology experience",
				skills: ["React", "Node.js", "PostgreSQL", "Express", "JavaScript"],
				location: "Pune, India",
				salaryMin: 1500000, // 15 LPA
				salaryMax: 2500000, // 25 LPA
				isRemote: true,
				isActive: true,
				postedById: hrUser.id,
			},
			{
				title: "DevOps Engineer",
				description:
					"Help us build and maintain our infrastructure. You'll work with cloud platforms, containerization, and automation.",
				requirements:
					"- 3+ years of DevOps experience\n- Kubernetes expertise\n- CI/CD pipeline setup and maintenance\n- AWS or Google Cloud Platform\n- Infrastructure as Code (Terraform, CloudFormation)",
				skills: ["Kubernetes", "Docker", "AWS", "Terraform", "CI/CD"],
				location: "Remote (India)",
				salaryMin: 2000000, // 20 LPA
				salaryMax: 3500000, // 35 LPA
				isRemote: true,
				isActive: true,
				postedById: hrUser.id,
			},
			{
				title: "QA Automation Engineer",
				description:
					"Build and maintain automated test suites. You'll work with modern testing frameworks and help ensure code quality.",
				requirements:
					"- 2+ years of QA automation experience\n- Selenium, Playwright, or Cypress experience\n- JavaScript or Python knowledge\n- Understanding of testing frameworks\n- Problem-solving skills",
				skills: ["Selenium", "Cypress", "JavaScript", "Testing", "Git"],
				location: "Gurgaon, India",
				salaryMin: 800000,  // 8 LPA
				salaryMax: 1400000, // 14 LPA
				isRemote: true,
				isActive: true,
				postedById: hrUser.id,
			},
		],
	});
	console.log(`✅ Created ${jobs.count} jobs`);

	// Create a test Candidate user
	const candidateUser = await prisma.user.create({
		data: {
			name: "Arvind Gautam",
			email: "user@mail.com",
			password: await bcryptjs.hash("user@7048", 10),
			role: "CANDIDATE",
			avatarUrl: null,
		},
	});

	console.log("✅ Created Candidate:", candidateUser.email);

	// Create an Interviewer user
	const interviewerUser = await prisma.user.create({
		data: {
			name: "Aniket Singh",
			email: "user@interviewer.com",
			password: await bcryptjs.hash("user@7048", 10),
			role: "INTERVIEWER",
			avatarUrl: null,
		},
	});

	console.log("✅ Created Interviewer:", interviewerUser.email);

	console.log("\n🎉 Database seeded successfully!");
	console.log("\n📋 Test Users:");
	console.log(`   HR Manager: hr@hr.com / user@7048`);
	console.log(`   Candidate: user@mail.com / user@7048`);
	console.log(`   Interviewer: user@interviewer.com / user@7048`);
}

main()
	.catch((e) => {
		console.error("❌ Seeding failed:", e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});