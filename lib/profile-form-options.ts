export const HEADLINE_OPTIONS = [
  "Software Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Digital Marketer",
  "Sales Executive",
  "HR Executive",
  "Accountant",
  "Content Writer",
  "Graphic Designer",
  "Nurse / Healthcare",
  "Teacher",
  "Fresh Graduate",
  "Business Analyst",
  "Customer Support",
] as const;

export const SKILL_OPTIONS = [
  "React",
  "JavaScript",
  "Python",
  "Java",
  "Node.js",
  "SQL",
  "Excel",
  "Communication",
  "Sales",
  "Marketing",
  "HTML/CSS",
  "TypeScript",
  "AWS",
  "MongoDB",
  "Customer Support",
  "MS Office",
  "Accounting",
  "Content Writing",
  "SEO",
  "UI/UX",
  "Android",
  "iOS",
  "Data Entry",
  "Project Management",
  "Machine Learning",
  "DevOps",
  "Angular",
  "Vue.js",
  "Docker",
  "Kubernetes",
  "Power BI",
  "Tally",
  "GST",
  "Digital Marketing",
  "Graphic Design",
] as const;

export const SKILL_GROUPS: Record<string, readonly string[]> = {
  Technology: ["React", "JavaScript", "Python", "Java", "Node.js", "TypeScript", "AWS", "MongoDB", "DevOps", "Angular"],
  Business: ["Sales", "Marketing", "Communication", "Project Management", "MS Office", "Accounting"],
  Creative: ["Content Writing", "SEO", "UI/UX", "Graphic Design", "Digital Marketing"],
  Other: ["Excel", "Customer Support", "Data Entry", "Tally", "GST", "Power BI"],
};

/** One-tap location shortcuts for India */
export const POPULAR_LOCATIONS: { label: string; parts: { country: string; state: string; city: string } }[] = [
  { label: "Bangalore", parts: { country: "India", state: "Karnataka", city: "Bangalore" } },
  { label: "Mumbai", parts: { country: "India", state: "Maharashtra", city: "Mumbai" } },
  { label: "Delhi NCR", parts: { country: "India", state: "Delhi", city: "Delhi NCR" } },
  { label: "Hyderabad", parts: { country: "India", state: "Telangana", city: "Hyderabad" } },
  { label: "Pune", parts: { country: "India", state: "Maharashtra", city: "Pune" } },
  { label: "Chennai", parts: { country: "India", state: "Tamil Nadu", city: "Chennai" } },
  { label: "Remote", parts: { country: "India", state: "Remote", city: "Remote / Work from home" } },
];

export const EXPERIENCE_OPTIONS = [
  { label: "Fresher", value: 0 },
  { label: "1 year", value: 1 },
  { label: "2 years", value: 2 },
  { label: "3 years", value: 3 },
  { label: "5 years", value: 5 },
  { label: "7 years", value: 7 },
  { label: "10+ years", value: 10 },
] as const;

export const DEGREE_OPTIONS = [
  "B.Tech / BE",
  "BCA",
  "MCA",
  "B.Sc",
  "M.Sc",
  "MBA",
  "B.Com",
  "M.Com",
  "BA",
  "MA",
  "Diploma",
  "12th Pass",
  "10th Pass",
  "PhD",
] as const;

export const INSTITUTION_OPTIONS = [
  "Delhi University",
  "Mumbai University",
  "Anna University",
  "VTU Karnataka",
  "IGNOU",
  "IIT / NIT",
  "BITS",
  "Private University",
  "Local College",
] as const;

export function graduationYears(count = 20) {
  const y = new Date().getFullYear();
  return Array.from({ length: count }, (_, i) => y - i);
}
