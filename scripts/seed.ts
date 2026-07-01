/**
 * Populate demo data for Job Hiring Point.
 *
 * Usage:
 *   npm run seed          # upsert demo data (safe to re-run)
 *   npm run seed:reset    # remove demo data then seed again
 *
 * Primary demo accounts (all roles): password Demo@12345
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

function normalizeSeedPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return null;
}

function phonePlaceholderEmail(phone: string) {
  return `${phone}@phone.jobhiringpoint.com`;
}

const DEMO_DOMAIN = "@demo.jobhiringpoint.com";
const DEMO_PASSWORD = "Demo@12345";

/** One easy login per role */
const PRIMARY_ACCOUNTS = {
  admin: { email: `admin${DEMO_DOMAIN}`, name: "Demo Admin" },
  seeker: { email: `seeker${DEMO_DOMAIN}`, name: "Demo Seeker" },
  recruiter: { email: `recruiter${DEMO_DOMAIN}`, name: "Demo Recruiter" },
} as const;

const reset = process.argv.includes("--reset");

const CATEGORIES = [
  {
    name: "Information Technology",
    slug: "it",
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&q=80",
  },
  {
    name: "Sales & Business",
    slug: "sales",
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=400&q=80",
  },
  {
    name: "Marketing",
    slug: "marketing",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&q=80",
  },
  {
    name: "Finance & Accounting",
    slug: "finance",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&q=80",
  },
  {
    name: "Human Resources",
    slug: "hr",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=400&q=80",
  },
  {
    name: "Design & Creative",
    slug: "design",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&q=80",
  },
  {
    name: "Data Science",
    slug: "data-science",
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=80",
  },
  {
    name: "Healthcare",
    slug: "healthcare",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400&q=80",
  },
  {
    name: "Engineering",
    slug: "engineering",
    isFeatured: true,
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&q=80",
  },
  {
    name: "Education & Training",
    slug: "education",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop&q=80",
  },
  {
    name: "Logistics & Supply Chain",
    slug: "logistics",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&q=80",
  },
  {
    name: "BPO & Customer Support",
    slug: "bpo",
    isFeatured: false,
    image: "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=400&q=80",
  },
] as const;

function companyLogo(name: string) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=002d62&color=fff&size=128&bold=true`;
}

type RecruiterSeed = {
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

const RECRUITERS: RecruiterSeed[] = [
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
          "<p>Analytics on hiring funnel and recruiter subscriptions.</p>",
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
          "<p>Automate regression for recruiter and seeker flows flows.</p>",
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
  {
    email: `tcs${DEMO_DOMAIN}`,
    name: "TCS Talent",
    plan: "premium",
    company: {
      name: "Tata Consultancy Services",
      industry: "IT Services",
      description: "Global IT services and consulting — digital transformation at scale.",
      website: "https://tcs.com",
      companySize: "10000+",
    },
    jobs: [
      {
        title: "Java Developer",
        categorySlug: "it",
        location: "Bangalore",
        salaryMin: 800000,
        salaryMax: 1500000,
        experienceMinYears: 2,
        requiredSkills: ["java", "spring boot", "sql", "microservices"],
        featured: true,
        descriptionHtml: "<p>Enterprise Java development for banking clients.</p>",
      },
      {
        title: "Business Analyst",
        categorySlug: "it",
        location: "Hyderabad",
        salaryMin: 900000,
        salaryMax: 1600000,
        experienceMinYears: 3,
        requiredSkills: ["requirements", "agile", "sql", "documentation"],
        descriptionHtml: "<p>Bridge business and engineering teams on large programs.</p>",
      },
      {
        title: "Network Engineer",
        categorySlug: "engineering",
        location: "Pune",
        salaryMin: 700000,
        salaryMax: 1200000,
        experienceMinYears: 2,
        requiredSkills: ["cisco", "networking", "firewall", "routing"],
        descriptionHtml: "<p>Maintain enterprise network infrastructure.</p>",
      },
    ],
  },
  {
    email: `infosys${DEMO_DOMAIN}`,
    name: "Infosys HR",
    plan: "pro",
    company: {
      name: "Infosys",
      industry: "IT Services",
      description: "Next-gen digital services and consulting across 50+ countries.",
      website: "https://infosys.com",
      companySize: "10000+",
    },
    jobs: [
      {
        title: "Python Developer",
        categorySlug: "it",
        location: "Mysore",
        salaryMin: 750000,
        salaryMax: 1400000,
        experienceMinYears: 2,
        requiredSkills: ["python", "django", "rest api", "postgresql"],
        featured: true,
        descriptionHtml: "<p>Build APIs and data pipelines for global clients.</p>",
      },
      {
        title: "SAP Consultant",
        categorySlug: "finance",
        location: "Bangalore",
        salaryMin: 1200000,
        salaryMax: 2200000,
        experienceMinYears: 4,
        requiredSkills: ["sap", "fico", "implementation", "consulting"],
        descriptionHtml: "<p>SAP FICO implementation for manufacturing clients.</p>",
      },
    ],
  },
  {
    email: `wipro${DEMO_DOMAIN}`,
    name: "Wipro Recruiter",
    plan: "pro",
    company: {
      name: "Wipro",
      industry: "IT Services",
      description: "Leading technology services and consulting company.",
      website: "https://wipro.com",
      companySize: "10000+",
    },
    jobs: [
      {
        title: "Cloud Engineer",
        categorySlug: "it",
        location: "Chennai",
        salaryMin: 1000000,
        salaryMax: 1800000,
        experienceMinYears: 3,
        requiredSkills: ["aws", "azure", "terraform", "kubernetes"],
        featured: true,
        descriptionHtml: "<p>Cloud migration projects for Fortune 500 accounts.</p>",
      },
      {
        title: "Technical Support Engineer",
        categorySlug: "bpo",
        location: "Remote",
        salaryMin: 400000,
        salaryMax: 700000,
        experienceMinYears: 1,
        requiredSkills: ["troubleshooting", "linux", "communication", "ticketing"],
        descriptionHtml: "<p>L2 support for enterprise SaaS products.</p>",
      },
    ],
  },
  {
    email: `flipkart${DEMO_DOMAIN}`,
    name: "Flipkart Talent",
    plan: "premium",
    company: {
      name: "Flipkart",
      industry: "E-commerce",
      description: "India's leading e-commerce marketplace.",
      website: "https://flipkart.com",
      companySize: "10000+",
    },
    jobs: [
      {
        title: "Product Manager",
        categorySlug: "marketing",
        location: "Bangalore",
        salaryMin: 2000000,
        salaryMax: 3500000,
        experienceMinYears: 5,
        requiredSkills: ["product strategy", "analytics", "roadmap", "agile"],
        featured: true,
        descriptionHtml: "<p>Own growth features for the mobile shopping app.</p>",
      },
      {
        title: "Warehouse Operations Lead",
        categorySlug: "logistics",
        location: "Delhi NCR",
        salaryMin: 600000,
        salaryMax: 1000000,
        experienceMinYears: 3,
        requiredSkills: ["operations", "inventory", "team management", "logistics"],
        descriptionHtml: "<p>Manage fulfilment centre operations and SLAs.</p>",
      },
      {
        title: "Android Developer",
        categorySlug: "it",
        location: "Bangalore",
        salaryMin: 1500000,
        salaryMax: 2800000,
        experienceMinYears: 3,
        requiredSkills: ["kotlin", "android", "mvvm", "firebase"],
        descriptionHtml: "<p>Ship features used by millions of shoppers daily.</p>",
      },
    ],
  },
  {
    email: `apollo${DEMO_DOMAIN}`,
    name: "Apollo HR",
    plan: "pro",
    company: {
      name: "Apollo Hospitals",
      industry: "Healthcare",
      description: "Asia's largest integrated healthcare provider.",
      website: "https://apollohospitals.com",
      companySize: "10000+",
    },
    jobs: [
      {
        title: "Staff Nurse",
        categorySlug: "healthcare",
        location: "Indore",
        salaryMin: 350000,
        salaryMax: 550000,
        experienceMinYears: 1,
        requiredSkills: ["nursing", "patient care", "icu", "communication"],
        featured: true,
        descriptionHtml: "<p>Join our multi-specialty hospital in Indore.</p>",
      },
      {
        title: "Medical Lab Technician",
        categorySlug: "healthcare",
        location: "Chennai",
        salaryMin: 300000,
        salaryMax: 500000,
        experienceMinYears: 1,
        requiredSkills: ["lab equipment", "sample analysis", "quality control"],
        descriptionHtml: "<p>Diagnostics lab operations and reporting.</p>",
      },
      {
        title: "Hospital Administrator",
        categorySlug: "healthcare",
        location: "Hyderabad",
        salaryMin: 700000,
        salaryMax: 1200000,
        experienceMinYears: 4,
        requiredSkills: ["healthcare ops", "compliance", "budgeting", "hr"],
        descriptionHtml: "<p>Oversee day-to-day hospital administration.</p>",
      },
    ],
  },
  {
    email: `byjus${DEMO_DOMAIN}`,
    name: "BYJU'S Recruiter",
    plan: "free",
    company: {
      name: "BYJU'S",
      industry: "EdTech",
      description: "India's largest ed-tech company transforming how students learn.",
      website: "https://byjus.com",
      companySize: "10000+",
    },
    jobs: [
      {
        title: "Academic Counselor",
        categorySlug: "education",
        location: "Indore",
        salaryMin: 400000,
        salaryMax: 700000,
        experienceMinYears: 1,
        requiredSkills: ["counselling", "sales", "communication", "crm"],
        descriptionHtml: "<p>Guide parents and students on learning programs.</p>",
      },
      {
        title: "Content Developer",
        categorySlug: "education",
        location: "Bangalore",
        salaryMin: 600000,
        salaryMax: 1000000,
        experienceMinYears: 2,
        requiredSkills: ["content writing", "curriculum", "video scripts", "english"],
        featured: true,
        descriptionHtml: "<p>Create engaging learning content for K-12.</p>",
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
      { recruiterEmail: `technova${DEMO_DOMAIN}`, jobTitle: "Senior Full Stack Developer", status: "shortlisted" as const },
      { recruiterEmail: `technova${DEMO_DOMAIN}`, jobTitle: "React Frontend Engineer", status: "applied" as const },
      { recruiterEmail: `growthmart${DEMO_DOMAIN}`, jobTitle: "Digital Marketing Manager", status: "rejected" as const },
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
      { recruiterEmail: `technova${DEMO_DOMAIN}`, jobTitle: "Data Analyst", status: "interview_scheduled" as const },
      { recruiterEmail: `finedge${DEMO_DOMAIN}`, jobTitle: "Chartered Accountant", status: "applied" as const },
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
      { recruiterEmail: `growthmart${DEMO_DOMAIN}`, jobTitle: "Inside Sales Executive", status: "shortlisted" as const },
      { recruiterEmail: `growthmart${DEMO_DOMAIN}`, jobTitle: "HR Generalist", status: "applied" as const },
    ],
  },
  {
    email: `vikram.patel${DEMO_DOMAIN}`,
    name: "Vikram Patel",
    profile: {
      phone: "9012345678",
      location: "Bangalore",
      headline: "Cloud engineer · AWS certified",
      skills: ["aws", "docker", "kubernetes", "terraform", "linux"],
      experienceYears: 4,
      experienceSummary: "Led cloud migration for mid-size fintech.",
      education: [{ degree: "B.E. IT", institution: "VTU", year: 2018 }],
    },
    applications: [
      { recruiterEmail: `wipro${DEMO_DOMAIN}`, jobTitle: "Cloud Engineer", status: "shortlisted" as const },
      { recruiterEmail: `tcs${DEMO_DOMAIN}`, jobTitle: "Java Developer", status: "applied" as const },
    ],
  },
  {
    email: `neha.gupta${DEMO_DOMAIN}`,
    name: "Neha Gupta",
    profile: {
      phone: "8899001122",
      location: "Indore",
      headline: "Staff nurse · ICU experience",
      skills: ["nursing", "patient care", "icu", "first aid"],
      experienceYears: 3,
      experienceSummary: "3 years in multi-specialty hospital ICU ward.",
      education: [{ degree: "B.Sc Nursing", institution: "RIMS", year: 2020 }],
    },
    applications: [
      { recruiterEmail: `apollo${DEMO_DOMAIN}`, jobTitle: "Staff Nurse", status: "interview_scheduled" as const },
      { recruiterEmail: `recruiter${DEMO_DOMAIN}`, jobTitle: "HR Executive", status: "applied" as const },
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
    email: { $regex: /@demo\.jobhiringpoint\.com$/i },
  }).select("_id");
  const userIds = demoUsers.map((u) => u._id);

  if (userIds.length) {
    const companies = await Company.find({ ownerId: { $in: userIds } }).select(
      "_id"
    );
    const companyIds = companies.map((c) => c._id);
    await Job.deleteMany({
      $or: [{ recruiterId: { $in: userIds } }, { companyId: { $in: companyIds } }],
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
          image: "image" in c ? c.image : "",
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
  role: "recruiter" | "job_seeker" | "admin";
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

async function seedRecruiters(categoryMap: Map<string, mongoose.Types.ObjectId>) {
  const featuredUntil = new Date(Date.now() + 14 * 86_400_000);

  for (const emp of RECRUITERS) {
    const user = await upsertUser({
      email: emp.email,
      name: emp.name,
      role: "recruiter",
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
          logoUrl: companyLogo(emp.company.name),
        },
      },
      { upsert: true, new: true }
    );

    console.log(`\nRecruiter: ${emp.company.name} (${emp.email})`);

    for (const j of emp.jobs) {
      const categoryId = categoryMap.get(j.categorySlug) ?? null;
      const featured = !!j.featured;

      await Job.findOneAndUpdate(
        { recruiterId: user._id, title: j.title },
        {
          $set: {
            recruiterId: user._id,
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
      const recruiter = await User.findOne({
        email: app.recruiterEmail.toLowerCase(),
      });
      if (!recruiter) continue;

      const job = await Job.findOne({
        recruiterId: recruiter._id,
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

async function seedPrimaryAccounts(categoryMap: Map<string, mongoose.Types.ObjectId>) {
  const featuredUntil = new Date(Date.now() + 14 * 86_400_000);

  await upsertUser({
    email: PRIMARY_ACCOUNTS.admin.email,
    name: PRIMARY_ACCOUNTS.admin.name,
    role: "admin",
  });
  console.log(`\nPrimary admin: ${PRIMARY_ACCOUNTS.admin.email}`);

  const seeker = await upsertUser({
    email: PRIMARY_ACCOUNTS.seeker.email,
    name: PRIMARY_ACCOUNTS.seeker.name,
    role: "job_seeker",
  });
  await JobSeekerProfile.findOneAndUpdate(
    { userId: seeker._id },
    {
      $set: {
        phone: "9876501234",
        location: "Indore",
        headline: "Software developer · open to work",
        skills: ["react", "node.js", "mongodb", "typescript"],
        experienceYears: 2,
        experienceSummary: "Built web apps for local businesses and startups.",
        education: [{ degree: "B.Tech", institution: "IIT Indore", year: 2022 }],
        resumeUrl:
          "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        resumeFilename: "demo-resume.pdf",
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Primary seeker: ${PRIMARY_ACCOUNTS.seeker.email}`);

  const recruiter = await upsertUser({
    email: PRIMARY_ACCOUNTS.recruiter.email,
    name: PRIMARY_ACCOUNTS.recruiter.name,
    role: "recruiter",
    plan: "pro",
  });
  const company = await Company.findOneAndUpdate(
    { ownerId: recruiter._id },
    {
      $set: {
        ownerId: recruiter._id,
        name: "Job Hiring Point Pvt Ltd",
        industry: "Staffing & Recruiting",
        description:
          "Demo recruiter account for testing job posts and applicant management.",
        website: "https://jobhiringpoint.com",
        companySize: "51-200",
        logoUrl: companyLogo("Job Hiring Point"),
      },
    },
    { upsert: true, new: true }
  );
  const itCategory = categoryMap.get("it");
  await Job.findOneAndUpdate(
    { recruiterId: recruiter._id, title: "Software Developer" },
    {
      $set: {
        recruiterId: recruiter._id,
        companyId: company._id,
        categoryId: itCategory ?? null,
        title: "Software Developer",
        descriptionHtml:
          "<p>Demo job listing for testing applications and recruiter dashboard.</p>",
        salaryMin: 600000,
        salaryMax: 1200000,
        location: "Indore",
        requiredSkills: ["react", "javascript", "html", "css"],
        experienceMinYears: 1,
        status: "published",
        publishedAt: new Date(),
        isFeatured: true,
        featuredExpiry: featuredUntil,
        views: 42,
      },
    },
    { upsert: true, new: true }
  );
  await Job.findOneAndUpdate(
    { recruiterId: recruiter._id, title: "HR Executive" },
    {
      $set: {
        recruiterId: recruiter._id,
        companyId: company._id,
        categoryId: categoryMap.get("hr") ?? null,
        title: "HR Executive",
        descriptionHtml: "<p>Recruitment and onboarding for staffing operations.</p>",
        salaryMin: 400000,
        salaryMax: 700000,
        location: "Indore",
        requiredSkills: ["recruitment", "interviewing", "hr policies"],
        experienceMinYears: 2,
        status: "published",
        publishedAt: new Date(),
        isFeatured: false,
        views: 28,
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Primary recruiter: ${PRIMARY_ACCOUNTS.recruiter.email}`);
}

/** OTP dev login — uses OTP_TEST_PHONE from .env (default 9999999999). */
async function seedOtpTestUser() {
  const raw = process.env.OTP_TEST_PHONE ?? "9999999999";
  const phone = normalizeSeedPhone(raw);
  if (!phone) return;

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const user = await User.findOneAndUpdate(
    { phone },
    {
      $set: {
        email: phonePlaceholderEmail(phone),
        name: "Demo Mobile User",
        role: "job_seeker",
        phone,
        phoneVerified: true,
        passwordHash,
        isActive: true,
        subscriptionPlan: "free",
      },
    },
    { upsert: true, new: true }
  );

  await JobSeekerProfile.findOneAndUpdate(
    { userId: user._id },
    {
      $set: {
        phone,
        location: "Indore",
        headline: "Demo account for mobile OTP login",
        resumeUrl:
          "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        resumeFilename: "demo-resume.pdf",
      },
    },
    { upsert: true, new: true }
  );

  const otp = process.env.OTP_TEST_CODE ?? "999999";
  console.log(`\nOTP test login: +91 ${phone} · OTP ${otp} (after npm run seed)`);
}

async function seedOptionalAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase();
  if (!email) return;
  if (email === PRIMARY_ACCOUNTS.admin.email) return;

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
  console.log(`\nExtra admin: ${email}`);
}

async function main() {
  console.log("Job Hiring Point — database seed\n");
  await connect();

  if (reset) {
    await clearDemoData();
  }

  console.log("Categories…");
  const categoryMap = await seedCategories();

  console.log("\nPrimary accounts (one per role)…");
  await seedPrimaryAccounts(categoryMap);
  await seedOtpTestUser();

  console.log("\nRecruiters & jobs…");
  await seedRecruiters(categoryMap);

  console.log("\nSeekers & applications…");
  await seedSeekers();

  await seedOptionalAdmin();

  console.log("\n✓ Seed complete.\n");
  console.log("Password for ALL demo accounts:", DEMO_PASSWORD);
  console.log("\n── Login by role ──");
  console.log(`  Admin:    ${PRIMARY_ACCOUNTS.admin.email}`);
  console.log(`  Seeker:   ${PRIMARY_ACCOUNTS.seeker.email}`);
  console.log(`  Recruiter: ${PRIMARY_ACCOUNTS.recruiter.email}`);
  console.log("\n── More demo accounts ──");
  console.log(`  Seeker:   priya.sharma${DEMO_DOMAIN}`);
  console.log(`  Recruiter: technova${DEMO_DOMAIN}`);
  console.log(`  Recruiter: growthmart${DEMO_DOMAIN}`);
  console.log("\nOpen http://localhost:3000/jobs to see published listings.\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => mongoose.disconnect());