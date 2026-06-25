/**
 * Populate demo data for NaukriHub.
 *
 * Usage:
 *   npm run seed          # upsert demo data (safe to re-run)
 *   npm run seed:reset    # remove demo data then seed again
 *
 * All demo accounts use password: Demo@12345
 */
import dotenv from "dotenv";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import "../models";
import { User } from "../models/User";
import { Company } from "../models/Company";
import { Category } from "../models/Category";
import { Job } from "../models/Job";
import { JobSeekerProfile } from "../models/JobSeekerProfile";
import { Application } from "../models/Application";
import { slugify } from "../lib/slug";

const DEMO_DOMAIN = "@demo.naukrihub.local";
const DEMO_PASSWORD = "Demo@12345";

const reset = process.argv.includes("--reset");

const CATEGORIES = [
  { name: "Information Technology", slug: "it", isFeatured: true },
  { name: "Sales & Business", slug: "sales", isFeatured: true },
  { name: "Marketing", slug: "marketing", isFeatured: false },
  { name: "Finance & Accounting", slug: "finance", isFeatured: false },
  { name: "Human Resources", slug: "hr", isFeatured: false },
  { name: "Design & Creative", slug: "design", isFeatured: false },
  { name: "Data Science", slug: "data-science", isFeatured: true },
  { name: "Healthcare", slug: "healthcare", isFeatured: false },
] as const;

type EmployerSeed = {
  email: string;
  name: string;
  plan: "free" | "pro" | "premium";
  company: {
    name: string;
    industry: string;
    description: string;
    website: string;
    companySize: string;
  };
  jobs: Array<{
    title: string;
    categorySlug: string;
    location: string;
    salaryMin: number;
    salaryMax: number;
    experienceMinYears: number;
    requiredSkills: string[];
    featured?: boolean;
    descriptionHtml: string;
  }>;
};

const EMPLOYERS: EmployerSeed[] = [
  {
    email: `technova${DEMO_DOMAIN}`,
    name: "TechNova HR",
    plan: "pro",
    company: {
      name: "TechNova Solutions",
      industry: "Software",
      description:
        "Product engineering company building hiring and fintech platforms for India.",
      website: "https://technova.example.com",
      companySize: "201-500",
    },
    jobs: [
      {
        title: "Senior Full Stack Developer",
        categorySlug: "it",
        location: "Noida",
        salaryMin: 1200000,
        salaryMax: 2200000,
        experienceMinYears: 3,
        requiredSkills: ["react", "node.js", "mongodb", "typescript"],
        featured: true,
        descriptionHtml:
          "<p>Build scalable job portal features with Next.js and MongoDB.</p><ul><li>Own API design</li><li>Code reviews</li></ul>",
      },
      {
        title: "React Frontend Engineer",
        categorySlug: "it",
        location: "Remote",
        salaryMin: 900000,
        salaryMax: 1600000,
        experienceMinYears: 2,
        requiredSkills: ["react", "typescript", "tailwind", "html", "css"],
        featured: true,
        descriptionHtml:
          "<p>Ship polished UI for millions of job seekers.</p>",
      },
      {
        title: "DevOps Engineer",
        categorySlug: "it",
        location: "Bangalore",
        salaryMin: 1400000,
        salaryMax: 2600000,
        experienceMinYears: 4,
        requiredSkills: ["aws", "docker", "kubernetes", "ci/cd"],
        descriptionHtml:
          "<p>Maintain CI/CD and observability for production workloads.</p>",
      },
      {
        title: "Data Analyst",
        categorySlug: "data-science",
        location: "Delhi",
        salaryMin: 700000,
        salaryMax: 1200000,
        experienceMinYears: 1,
        requiredSkills: ["sql", "python", "excel", "power bi"],
        descriptionHtml:
          "<p>Analytics on hiring funnel and employer subscriptions.</p>",
      },
      {
        title: "QA Automation Engineer",
        categorySlug: "it",
        location: "Noida",
        salaryMin: 800000,
        salaryMax: 1400000,
        experienceMinYears: 2,
        requiredSkills: ["selenium", "playwright", "javascript"],
        descriptionHtml:
          "<p>Automate regression for employer and seeker flows.</p>",
      },
    ],
  },
  {
    email: `growthmart${DEMO_DOMAIN}`,
    name: "GrowthMart Talent",
    plan: "free",
    company: {
      name: "GrowthMart Retail",
      industry: "E-commerce",
      description: "Omni-channel retail brand expanding across tier-2 cities.",
      website: "https://growthmart.example.com",
      companySize: "1001-5000",
    },
    jobs: [
      {
        title: "Digital Marketing Manager",
        categorySlug: "marketing",
        location: "Mumbai",
        salaryMin: 900000,
        salaryMax: 1500000,
        experienceMinYears: 4,
        requiredSkills: ["seo", "google ads", "meta ads", "analytics"],
        descriptionHtml:
          "<p>Lead performance campaigns for seasonal sales.</p>",
      },
      {
        title: "Inside Sales Executive",
        categorySlug: "sales",
        location: "Pune",
        salaryMin: 400000,
        salaryMax: 700000,
        experienceMinYears: 1,
        requiredSkills: ["communication", "crm", "negotiation"],
        descriptionHtml:
          "<p>B2B outreach to onboard marketplace sellers.</p>",
      },
      {
        title: "HR Generalist",
        categorySlug: "hr",
        location: "Mumbai",
        salaryMin: 500000,
        salaryMax: 900000,
        experienceMinYears: 2,
        requiredSkills: ["recruitment", "payroll", "hr policies"],
        descriptionHtml:
          "<p>Support hiring for retail stores and warehouse staff.</p>",
      },
    ],
  },
  {
    email: `finedge${DEMO_DOMAIN}`,
    name: "FinEdge Recruiter",
    plan: "premium",
    company: {
      name: "FinEdge Capital",
      industry: "Finance",
      description: "Boutique advisory and lending for SMEs.",
      website: "https://finedge.example.com",
      companySize: "51-200",
    },
    jobs: [
      {
        title: "Chartered Accountant",
        categorySlug: "finance",
        location: "Delhi",
        salaryMin: 1000000,
        salaryMax: 1800000,
        experienceMinYears: 3,
        requiredSkills: ["accounting", "gst", "tally", "audit"],
        featured: true,
        descriptionHtml:
          "<p>Manage compliance and MIS for lending portfolio.</p>",
      },
      {
        title: "UI/UX Designer",
        categorySlug: "design",
        location: "Gurgaon",
        salaryMin: 800000,
        salaryMax: 1400000,
        experienceMinYears: 2,
        requiredSkills: ["figma", "ui design", "ux research", "prototyping"],
        descriptionHtml:
          "<p>Design mobile-first flows for loan applications.</p>",
      },
    ],
  },
];

const SEEKERS = [
  {
    email: `priya.sharma${DEMO_DOMAIN}`,
    name: "Priya Sharma",
    profile: {
      phone: "9876543210",
      location: "Noida",
      headline: "Full stack developer · 3 yrs exp",
      skills: ["react", "node.js", "mongodb", "typescript", "html", "css"],
      experienceYears: 3,
      experienceSummary:
        "Built internal dashboards and customer portals at a product startup.",
      education: [
        { degree: "B.Tech CSE", institution: "UIET", year: 2020 },
      ],
    },
    applications: [
      { employerEmail: `technova${DEMO_DOMAIN}`, jobTitle: "Senior Full Stack Developer", status: "shortlisted" as const },
      { employerEmail: `technova${DEMO_DOMAIN}`, jobTitle: "React Frontend Engineer", status: "applied" as const },
      { employerEmail: `growthmart${DEMO_DOMAIN}`, jobTitle: "Digital Marketing Manager", status: "rejected" as const },
    ],
  },
  {
    email: `rahul.singh${DEMO_DOMAIN}`,
    name: "Rahul Singh",
    profile: {
      phone: "9123456780",
      location: "Delhi",
      headline: "Data & analytics professional",
      skills: ["sql", "python", "excel", "power bi", "statistics"],
      experienceYears: 2,
      experienceSummary: "Reporting and funnel analysis for ed-tech.",
      education: [
        { degree: "B.Sc Statistics", institution: "DU", year: 2021 },
      ],
    },
    applications: [
      { employerEmail: `technova${DEMO_DOMAIN}`, jobTitle: "Data Analyst", status: "interview_scheduled" as const },
      { employerEmail: `finedge${DEMO_DOMAIN}`, jobTitle: "Chartered Accountant", status: "applied" as const },
    ],
  },
  {
    email: `anita.verma${DEMO_DOMAIN}`,
    name: "Anita Verma",
    profile: {
      phone: "9988776655",
      location: "Mumbai",
      headline: "Sales & CRM specialist",
      skills: ["communication", "crm", "negotiation", "b2b sales"],
      experienceYears: 4,
      experienceSummary: "Exceeded quarterly targets in SaaS inside sales.",
      education: [
        { degree: "MBA Marketing", institution: "NMIMS", year: 2019 },
      ],
    },
    applications: [
      { employerEmail: `growthmart${DEMO_DOMAIN}`, jobTitle: "Inside Sales Executive", status: "shortlisted" as const },
      { employerEmail: `growthmart${DEMO_DOMAIN}`, jobTitle: "HR Generalist", status: "applied" as const },
    ],
  },
];

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is missing. Add it to .env.local or .env in the project root."
    );
  }
  await mongoose.connect(uri);
}

async function clearDemoData() {
  const demoUsers = await User.find({
    email: { $regex: /@demo\.naukrihub\.local$/i },
  }).select("_id");
  const userIds = demoUsers.map((u) => u._id);

  if (userIds.length) {
    const companies = await Company.find({ ownerId: { $in: userIds } }).select(
      "_id"
    );
    const companyIds = companies.map((c) => c._id);
    await Job.deleteMany({
      $or: [{ employerId: { $in: userIds } }, { companyId: { $in: companyIds } }],
    });
    await Company.deleteMany({ ownerId: { $in: userIds } });
    await JobSeekerProfile.deleteMany({ userId: { $in: userIds } });
    await Application.deleteMany({ seekerId: { $in: userIds } });
    await User.deleteMany({ _id: { $in: userIds } });
  }

  const slugs = CATEGORIES.map((c) => c.slug);
  await Category.deleteMany({ slug: { $in: slugs } });

  console.log("Removed previous demo data.");
}

async function seedCategories() {
  const map = new Map<string, mongoose.Types.ObjectId>();
  for (const c of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: c.slug },
      {
        $set: {
          name: c.name,
          slug: c.slug,
          isFeatured: c.isFeatured,
          icon: "",
          image: "",
        },
      },
      { upsert: true, new: true }
    );
    map.set(c.slug, doc._id);
    console.log(`  Category: ${c.name}`);
  }
  return map;
}

async function upsertUser(input: {
  email: string;
  name: string;
  role: "employer" | "job_seeker" | "admin";
  plan?: "free" | "pro" | "premium";
}) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const expires =
    input.plan && input.plan !== "free"
      ? new Date(Date.now() + 30 * 86_400_000)
      : null;

  const user = await User.findOneAndUpdate(
    { email: input.email.toLowerCase() },
    {
      $set: {
        name: input.name,
        role: input.role,
        passwordHash,
        isActive: true,
        subscriptionPlan: input.plan ?? "free",
        subscriptionExpiresAt: expires,
      },
    },
    { upsert: true, new: true }
  );
  return user;
}

async function seedEmployers(categoryMap: Map<string, mongoose.Types.ObjectId>) {
  const featuredUntil = new Date(Date.now() + 14 * 86_400_000);

  for (const emp of EMPLOYERS) {
    const user = await upsertUser({
      email: emp.email,
      name: emp.name,
      role: "employer",
      plan: emp.plan,
    });

    const company = await Company.findOneAndUpdate(
      { ownerId: user._id },
      {
        $set: {
          ownerId: user._id,
          name: emp.company.name,
          industry: emp.company.industry,
          description: emp.company.description,
          website: emp.company.website,
          companySize: emp.company.companySize,
        },
      },
      { upsert: true, new: true }
    );

    console.log(`\nEmployer: ${emp.company.name} (${emp.email})`);

    for (const j of emp.jobs) {
      const categoryId = categoryMap.get(j.categorySlug) ?? null;
      const featured = !!j.featured;

      await Job.findOneAndUpdate(
        { employerId: user._id, title: j.title },
        {
          $set: {
            employerId: user._id,
            companyId: company._id,
            categoryId,
            title: j.title,
            descriptionHtml: j.descriptionHtml,
            salaryMin: j.salaryMin,
            salaryMax: j.salaryMax,
            location: j.location,
            requiredSkills: j.requiredSkills,
            experienceMinYears: j.experienceMinYears,
            status: "published",
            publishedAt: new Date(),
            moderationNote: "",
            isFeatured: featured,
            featuredExpiry: featured ? featuredUntil : null,
            views: Math.floor(Math.random() * 80) + 10,
          },
        },
        { upsert: true, new: true }
      );
      console.log(`  Job: ${j.title}${featured ? " ★" : ""}`);
    }
  }
}

async function seedSeekers() {
  const placeholderResume =
    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

  for (const s of SEEKERS) {
    const user = await upsertUser({
      email: s.email,
      name: s.name,
      role: "job_seeker",
    });

    await JobSeekerProfile.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          ...s.profile,
          resumeUrl: placeholderResume,
          resumeFilename: "demo-resume.pdf",
        },
      },
      { upsert: true, new: true }
    );

    console.log(`\nSeeker: ${s.name} (${s.email})`);

    for (const app of s.applications) {
      const employer = await User.findOne({
        email: app.employerEmail.toLowerCase(),
      });
      if (!employer) continue;

      const job = await Job.findOne({
        employerId: employer._id,
        title: app.jobTitle,
      });
      if (!job) continue;

      const updates: Record<string, unknown> = { status: app.status };
      if (app.status === "interview_scheduled") {
        updates.interviewAt = new Date(Date.now() + 3 * 86_400_000);
        updates.interviewNotes = "Video call — link shared by email.";
      }

      await Application.findOneAndUpdate(
        { jobId: job._id, seekerId: user._id },
        { $set: updates },
        { upsert: true, new: true }
      );
      console.log(`  Applied: ${app.jobTitle} → ${app.status}`);
    }
  }
}

async function seedOptionalAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase();
  if (!email) return;

  const existing = await User.findOne({ role: "admin" });
  if (existing && existing.email !== email) {
    console.log("\nAdmin already exists — skipping SEED_ADMIN_EMAIL.");
    return;
  }

  await upsertUser({
    email,
    name: process.env.SEED_ADMIN_NAME || "Demo Admin",
    role: "admin",
  });
  console.log(`\nAdmin: ${email}`);
}

async function main() {
  console.log("NaukriHub seed\n");
  await connect();

  if (reset) {
    await clearDemoData();
  }

  console.log("Categories…");
  const categoryMap = await seedCategories();

  console.log("\nEmployers & jobs…");
  await seedEmployers(categoryMap);

  console.log("\nSeekers & applications…");
  await seedSeekers();

  await seedOptionalAdmin();

  console.log("\n✓ Seed complete.\n");
  console.log("Demo password for all accounts:", DEMO_PASSWORD);
  console.log("\nLogin examples:");
  console.log(`  Seeker:   priya.sharma${DEMO_DOMAIN}`);
  console.log(`  Employer: technova${DEMO_DOMAIN}`);
  console.log(`  Employer: growthmart${DEMO_DOMAIN}`);
  console.log("\nOpen http://localhost:3000/jobs to see published listings.\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => mongoose.disconnect());