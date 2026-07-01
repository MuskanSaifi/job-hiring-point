export type CareerArticle = {
  slug: string;
  title: string;
  excerpt: string;
  readMinutes: number;
  category: string;
  body: string[];
};

export const CAREER_ARTICLES: CareerArticle[] = [
  {
    slug: "resume-tips",
    title: "How to write a resume that gets shortlisted",
    excerpt:
      "Structure your resume with clear sections, quantify achievements, and tailor skills to each role.",
    readMinutes: 6,
    category: "Resume",
    body: [
      "Recruiters spend less than 10 seconds on the first scan of a resume. Lead with a crisp summary, your most relevant skills, and measurable impact from recent roles.",
      "Use a clean one-page format for early career profiles and two pages only when you have 8+ years of experience. Avoid graphics-heavy templates that break ATS parsers.",
      "Quantify results wherever possible: revenue influenced, users served, tickets resolved, or percentage improvements. Numbers stand out in a pile of generic bullet points.",
      "Tailor your resume for each application. Mirror keywords from the job description in your skills and experience sections — without keyword stuffing.",
      "Upload your final PDF to your Job Hiring Point profile so recruiters can download it when you apply.",
    ],
  },
  {
    slug: "interview-tips",
    title: "Ace your first job interview",
    excerpt:
      "Research the company, prepare STAR-format answers, and follow up with a thank-you note.",
    readMinutes: 5,
    category: "Interview",
    body: [
      "Before the interview, read the company page on Job Hiring Point, visit their website, and note recent news or product launches you can reference naturally.",
      "Prepare five STAR stories (Situation, Task, Action, Result) covering teamwork, conflict, ownership, learning from failure, and delivering under pressure.",
      "For video interviews, test your camera, microphone, and internet 30 minutes early. Choose a quiet, well-lit space with a neutral background.",
      "Ask thoughtful questions at the end: team structure, success metrics for the role, and growth paths. This shows genuine interest.",
      "Send a short thank-you email within 24 hours referencing something specific from the conversation.",
    ],
  },
  {
    slug: "career-switch",
    title: "Switching careers in 2026",
    excerpt:
      "Identify transferable skills, upskill with online courses, and grow your professional network.",
    readMinutes: 7,
    category: "Career growth",
    body: [
      "List skills from your current role that apply to the target industry: communication, analytics, project management, or customer empathy often transfer well.",
      "Close skill gaps with focused courses and build a small portfolio or side project that proves you can do the new work.",
      "Rewrite your headline and summary on Job Hiring Point to emphasise transferable strengths rather than only your old job title.",
      "Network intentionally: informational interviews, alumni groups, and industry connections in your target field.",
      "Consider intermediate roles that bridge your past experience and future goal — a stepping-stone job can be faster than a cold switch.",
    ],
  },
  {
    slug: "salary-negotiation",
    title: "Negotiating your salary offer",
    excerpt:
      "Know market rates, consider total compensation, and negotiate respectfully after an offer.",
    readMinutes: 5,
    category: "Salary",
    body: [
      "Research salary ranges on our Salaries page and similar roles on Job Hiring Point before the offer conversation starts.",
      "Evaluate total compensation: base salary, bonus, stock, health insurance, leave policy, and remote flexibility — not just the headline number.",
      "Wait until you have a written offer before negotiating. Express enthusiasm first, then ask if there is flexibility on salary or joining bonus.",
      "Use data, not demands: 'Based on my research and the scope of this role, I was hoping for X — is there room to adjust?'",
      "If salary is fixed, negotiate other benefits: extra leave, learning budget, or a review in six months.",
    ],
  },
  {
    slug: "online-profile",
    title: "Build a strong online profile for recruiters",
    excerpt:
      "A complete profile with the right keywords helps recruiters discover you on Job Hiring Point.",
    readMinutes: 4,
    category: "Personal brand",
    body: [
      "Use a professional headshot and a headline that states your role and value proposition, not just your job title.",
      "Write a summary in first person covering what you do, key achievements, and what roles you are open to.",
      "Add skills endorsed by colleagues and request recommendations from managers or clients.",
      "Keep your experience section aligned with your Job Hiring Point resume so both profiles tell the same story.",
      "Engage with industry content weekly — thoughtful comments increase your visibility in recruiter searches.",
    ],
  },
  {
    slug: "fresher-job-search",
    title: "Job search guide for fresh graduates",
    excerpt:
      "Start early, apply widely but thoughtfully, and use internships to build proof of skills.",
    readMinutes: 6,
    category: "Freshers",
    body: [
      "Create your Job Hiring Point profile before graduation with projects, internships, and academic achievements.",
      "Set job alerts for entry-level and trainee roles in your target cities so you hear about openings immediately.",
      "Apply to internships and graduate programmes even if your dream company is not hiring full-time yet.",
      "Practise aptitude tests and basic coding or domain exercises common in your industry.",
      "Follow up on applications after two weeks if you have not heard back — a polite email shows initiative.",
    ],
  },
];

export function getCareerArticle(slug: string) {
  return CAREER_ARTICLES.find((a) => a.slug === slug) ?? null;
}
