export type ParsedEducation = {
  degree: string;
  institution: string;
  year?: number;
};

export type ParsedResumeFields = {
  phone?: string;
  email?: string;
  location?: string;
  headline?: string;
  skills?: string[];
  experienceYears?: number;
  experienceSummary?: string;
  education?: ParsedEducation[];
};

const INDIAN_CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
  "Noida",
  "Gurugram",
  "Gurgaon",
  "Chandigarh",
  "Indore",
  "Bhopal",
  "Kochi",
  "Coimbatore",
  "Nagpur",
  "Surat",
  "Remote",
];

const COMMON_SKILLS = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C++",
  "C#",
  "Go",
  "Rust",
  "PHP",
  "Ruby",
  "Swift",
  "Kotlin",
  "React",
  "React Native",
  "Next.js",
  "Node.js",
  "Express",
  "Angular",
  "Vue",
  "HTML",
  "CSS",
  "Tailwind",
  "SQL",
  "MongoDB",
  "PostgreSQL",
  "MySQL",
  "Redis",
  "AWS",
  "Azure",
  "GCP",
  "Docker",
  "Kubernetes",
  "Git",
  "Linux",
  "REST API",
  "GraphQL",
  "Machine Learning",
  "Data Analysis",
  "Excel",
  "Power BI",
  "Tableau",
  "Sales",
  "Marketing",
  "SEO",
  "Communication",
  "Leadership",
  "Project Management",
  "Agile",
  "Scrum",
  "Figma",
  "Photoshop",
  "Accounting",
  "Tally",
  "SAP",
];

const DEGREE_PATTERN =
  /\b(B\.?\s*Tech|M\.?\s*Tech|B\.?\s*E\.?|M\.?\s*E\.?|B\.?\s*Sc|M\.?\s*Sc|B\.?\s*Com|M\.?\s*Com|B\.?\s*A|M\.?\s*A|MBA|MCA|BCA|BBA|Ph\.?\s*D|Diploma|12th|10th|HSC|SSC|Intermediate|Graduation|Post Graduation)\b/gi;

function normalizeWhitespace(text: string) {
  return text.replace(/\r/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

function extractSection(text: string, headings: string[]): string | null {
  const lower = text.toLowerCase();
  for (const heading of headings) {
    const idx = lower.indexOf(heading.toLowerCase());
    if (idx === -1) continue;
    const start = idx + heading.length;
    const rest = text.slice(start);
    const nextHeading = rest.search(
      /\n\s*(experience|education|skills|projects|certifications|work history|employment|summary|objective|profile|contact)\s*\n/i
    );
    const chunk = (nextHeading > 0 ? rest.slice(0, nextHeading) : rest).trim();
    if (chunk.length > 20) return chunk.slice(0, 2000);
  }
  return null;
}

function extractPhone(text: string): string | undefined {
  const labeled = text.match(/(?:phone|mobile|contact|tel)[:\s]+(?:\+91[\s-]?)?([6-9]\d{9})/i);
  if (labeled?.[1]) return labeled[1];

  const indian = text.match(/(?:\+91[\s-]?)?([6-9]\d{9})\b/);
  if (indian?.[1]) return indian[1];

  return undefined;
}

function extractEmail(text: string): string | undefined {
  const m = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  return m?.[0]?.toLowerCase();
}

function extractLocation(text: string): string | undefined {
  const labeled = text.match(/(?:location|address|city)[:\s]+([^\n|]+)/i);
  if (labeled?.[1]) {
    const val = labeled[1].trim().slice(0, 120);
    if (val.length >= 2) return val;
  }

  for (const city of INDIAN_CITIES) {
    const re = new RegExp(`\\b${city}\\b`, "i");
    if (re.test(text)) return city === "Bangalore" ? "Bengaluru" : city;
  }

  return undefined;
}

function extractExperienceYears(text: string): number | undefined {
  const labeled = text.match(/(\d{1,2})\+?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:experience|exp)/i);
  if (labeled?.[1]) {
    const n = Number(labeled[1]);
    if (n >= 0 && n <= 60) return n;
  }

  const ranges = [...text.matchAll(/(20\d{2}|19\d{2})\s*[-–—to]+\s*(20\d{2}|19\d{2}|present|current)/gi)];
  if (ranges.length > 0) {
    const years = new Set<number>();
    for (const m of ranges) {
      years.add(Number(m[1].slice(0, 4)));
      const endRaw = m[2].toLowerCase();
      const endYear =
        endRaw === "present" || endRaw === "current"
          ? new Date().getFullYear()
          : Number(m[2].slice(0, 4));
      if (endYear) years.add(endYear);
    }
    if (years.size >= 2) {
      const span = Math.max(...years) - Math.min(...years);
      if (span >= 0 && span <= 60) return span;
    }
  }

  return undefined;
}

function extractSkills(text: string): string[] {
  const found = new Set<string>();
  const section = extractSection(text, [
    "skills",
    "technical skills",
    "core competencies",
    "key skills",
    "technologies",
  ]);

  const haystack = section ?? text;
  for (const skill of COMMON_SKILLS) {
    const re = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (re.test(haystack)) found.add(skill);
  }

  if (section) {
    const tokens = section
      .split(/[,|•\n·\-–—]/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2 && s.length <= 40);
    for (const t of tokens) {
      if (!/^\d/.test(t) && !/^(skills|technical)/i.test(t)) {
        found.add(t.replace(/^and\s+/i, ""));
      }
    }
  }

  return [...found].slice(0, 20);
}

function extractEducation(text: string): ParsedEducation[] {
  const entries: ParsedEducation[] = [];
  const section = extractSection(text, ["education", "academic", "qualification"]) ?? text;

  const lines = section.split("\n").map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    DEGREE_PATTERN.lastIndex = 0;
    const degreeMatch = line.match(DEGREE_PATTERN);
    if (!degreeMatch) continue;

    const degree = degreeMatch[0].replace(/\s+/g, " ").trim();
    const yearMatch = line.match(/\b(19|20)\d{2}\b/);
    const year = yearMatch ? Number(yearMatch[0]) : undefined;

    let institution = line
      .replace(DEGREE_PATTERN, "")
      .replace(/\b(19|20)\d{2}\b/g, "")
      .replace(/[,|·\-–—]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (institution.length < 3) {
      const atMatch = line.match(/\b(?:at|from|,)\s+([A-Z][\w\s&.']{2,60})/i);
      institution = atMatch?.[1]?.trim() ?? institution;
    }

    if (institution.length >= 3) {
      entries.push({
        degree: degree.slice(0, 200),
        institution: institution.slice(0, 200),
        ...(year ? { year } : {}),
      });
    }
  }

  const seen = new Set<string>();
  return entries
    .filter((e) => {
      const key = `${e.degree}|${e.institution}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 5);
}

function extractHeadline(text: string, email?: string): string | undefined {
  const summary = extractSection(text, [
    "professional summary",
    "summary",
    "profile",
    "objective",
    "about me",
  ]);
  if (summary) {
    const firstLine = summary.split("\n")[0]?.trim();
    if (firstLine && firstLine.length >= 8 && firstLine.length <= 200) {
      return firstLine;
    }
  }

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  for (const line of lines.slice(0, 8)) {
    if (line.length < 8 || line.length > 120) continue;
    if (email && line.includes(email)) continue;
    if (/[@+]?\d{5,}/.test(line)) continue;
    if (/^(resume|curriculum vitae|cv)$/i.test(line)) continue;
    DEGREE_PATTERN.lastIndex = 0;
    if (DEGREE_PATTERN.test(line)) continue;
    return line.slice(0, 200);
  }

  return undefined;
}

function extractExperienceSummary(text: string): string | undefined {
  const section = extractSection(text, [
    "professional summary",
    "summary",
    "profile",
    "objective",
    "experience summary",
    "about me",
  ]);
  if (section && section.length >= 40) {
    return section.slice(0, 5000);
  }

  const exp = extractSection(text, [
    "experience",
    "work experience",
    "employment history",
    "professional experience",
  ]);
  if (exp && exp.length >= 40) {
    return exp.slice(0, 5000);
  }

  return undefined;
}

export function parseResumeText(raw: string): ParsedResumeFields {
  const text = normalizeWhitespace(raw);
  if (!text || text.length < 30) {
    return {};
  }

  const email = extractEmail(text);
  const phone = extractPhone(text);
  const location = extractLocation(text);
  const skills = extractSkills(text);
  const experienceYears = extractExperienceYears(text);
  const education = extractEducation(text);
  const headline = extractHeadline(text, email);
  const experienceSummary = extractExperienceSummary(text);

  const result: ParsedResumeFields = {};
  if (phone) result.phone = phone;
  if (email) result.email = email;
  if (location) result.location = location;
  if (headline) result.headline = headline;
  if (skills.length) result.skills = skills;
  if (experienceYears != null) result.experienceYears = experienceYears;
  if (experienceSummary) result.experienceSummary = experienceSummary;
  if (education.length) result.education = education;

  return result;
}

export async function extractResumeText(buffer: Buffer, filename: string): Promise<string> {
  const ext = (filename.split(".").pop() ?? "").toLowerCase();

  if (ext === "pdf") {
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text ?? "";
    } finally {
      await parser.destroy();
    }
  }

  if (ext === "docx") {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value ?? "";
  }

  if (ext === "doc") {
    throw new Error(
      "Old .doc files cannot be parsed automatically. Please upload PDF or DOCX."
    );
  }

  throw new Error("Unsupported resume format. Upload PDF or DOCX.");
}

export async function parseResumeBuffer(
  buffer: Buffer,
  filename: string
): Promise<{ text: string; fields: ParsedResumeFields }> {
  const text = await extractResumeText(buffer, filename);
  return { text, fields: parseResumeText(text) };
}

export function countParsedFields(fields: ParsedResumeFields): number {
  let n = 0;
  if (fields.phone) n++;
  if (fields.email) n++;
  if (fields.location) n++;
  if (fields.headline) n++;
  if (fields.skills?.length) n++;
  if (fields.experienceYears != null) n++;
  if (fields.experienceSummary) n++;
  if (fields.education?.length) n++;
  return n;
}
